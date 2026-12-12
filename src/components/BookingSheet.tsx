import { useEffect, useRef, useState } from 'react';
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Check,
  Copy,
  X,
} from 'lucide-react';
import { BOOKING_TREATMENT_OPTIONS, CLINIC_INFO } from '../data/clinicData';
import {
  computePointerVelocity,
  resolveSheetDismissal,
  rubberband,
  type PointerSample,
} from '../utils/applePhysics';
import {
  buildWhatsAppBookingMessage,
  buildWhatsAppBookingUrl,
  getAvailableDays,
  getCustomScheduleBounds,
  getCustomTimeLimits,
  getDefaultQuickSelection,
  validateBookingForm,
  validateCustomDateTime,
  validatePhaseOne,
  type BookingValidationErrors,
  type DaySlot,
} from '../utils/booking';

interface BookingSheetProps {
  open: boolean;
  initialTreatmentId: string;
  onClose: () => void;
}

interface ReadyWhatsAppHandoff {
  url: string;
  message: string;
  dayLabel: string;
  timeLabel: string;
}

type BookingPhase = 1 | 2;
type ScheduleMode = 'quick' | 'custom';

export function BookingSheet({
  open,
  initialTreatmentId,
  onClose,
}: BookingSheetProps) {
  const reduceMotion = useReducedMotion();

  // Phase navigation (Apple spatial consistency: directional symmetric slide)
  const [phase, setPhase] = useState<BookingPhase>(1);
  const [phaseDirection, setPhaseDirection] = useState<1 | -1>(1);
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>('quick');

  // Phase 1 state (Information collection)
  const [treatmentId, setTreatmentId] = useState(initialTreatmentId || 'avaliacao');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // Phase 2 state (Quick 5-day São Paulo schedule + Custom date/time)
  const [days, setDays] = useState<DaySlot[]>(() => getAvailableDays());
  const [dayIso, setDayIso] = useState<string>(
    () => getDefaultQuickSelection(days).dayIso
  );
  const [timeSlot, setTimeSlot] = useState<string>(
    () => getDefaultQuickSelection(days).timeSlot
  );

  const [customMinDate, setCustomMinDate] = useState<string>(
    () => getCustomScheduleBounds().minDateIso
  );
  const [customDate, setCustomDate] = useState<string>(
    () => getCustomScheduleBounds().defaultDateIso
  );
  const [customTime, setCustomTime] = useState<string>(
    () => getCustomScheduleBounds().defaultTime
  );
  const [customDateError, setCustomDateError] = useState<string | undefined>();
  const [customTimeError, setCustomTimeError] = useState<string | undefined>();

  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [readyHandoff, setReadyHandoff] = useState<ReadyWhatsAppHandoff | null>(null);
  const [copied, setCopied] = useState(false);

  // Apple Fluid Interfaces 1:1 drag + interruptible spring physics
  const panelRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const dragStartY = useRef<number | null>(null);
  const startSheetY = useRef<number>(0);
  const samplesRef = useRef<PointerSample[]>([]);
  const isDragging = useRef<boolean>(false);

  // Recompute live São Paulo schedule every time the sheet opens
  useEffect(() => {
    if (open) {
      const now = new Date();
      const freshDays = getAvailableDays(now);
      const quickDefault = getDefaultQuickSelection(freshDays);
      const customBounds = getCustomScheduleBounds(now);

      setPhase(1);
      setPhaseDirection(1);
      setScheduleMode('quick');
      setTreatmentId(initialTreatmentId || 'avaliacao');
      setDays(freshDays);
      setDayIso(quickDefault.dayIso);
      setTimeSlot(quickDefault.timeSlot);
      setCustomMinDate(customBounds.minDateIso);
      setCustomDate(customBounds.defaultDateIso);
      setCustomTime(customBounds.defaultTime);
      setCustomDateError(undefined);
      setCustomTimeError(undefined);
      setErrors({});
      setReadyHandoff(null);
      setCopied(false);
      y.stop();
      y.set(0);
    }
  }, [open, initialTreatmentId, y]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const selectedDay = days.find((d) => d.iso === dayIso) ?? days[0];
  const selectedTreatment =
    BOOKING_TREATMENT_OPTIONS.find((t) => t.id === treatmentId) ??
    BOOKING_TREATMENT_OPTIONS[0];
  const customLimits = getCustomTimeLimits(customDate);

  const handleGoToPhaseTwo = (e: React.FormEvent) => {
    e.preventDefault();
    const phaseOneErrors = validatePhaseOne({ name, email });
    setErrors(phaseOneErrors);
    if (Object.keys(phaseOneErrors).length > 0) return;

    // Refresh São Paulo clock right as the user enters Phase 2
    const now = new Date();
    const freshDays = getAvailableDays(now);
    const quickDefault = getDefaultQuickSelection(freshDays);
    const customBounds = getCustomScheduleBounds(now);

    setDays(freshDays);
    if (!freshDays.some((d) => d.iso === dayIso && d.hasAvailableSlots)) {
      setDayIso(quickDefault.dayIso);
      setTimeSlot(quickDefault.timeSlot);
    }
    setCustomMinDate(customBounds.minDateIso);
    if (!customDate || customDate < customBounds.minDateIso) {
      setCustomDate(customBounds.defaultDateIso);
      setCustomTime(customBounds.defaultTime);
    }

    setPhaseDirection(1);
    setPhase(2);
  };

  const handleBackToPhaseOne = () => {
    setPhaseDirection(-1);
    setPhase(1);
    setErrors({});
    setCustomDateError(undefined);
    setCustomTimeError(undefined);
  };

  const handleSelectDay = (day: DaySlot) => {
    setDayIso(day.iso);
    if (!day.availableSlots.includes(timeSlot)) {
      setTimeSlot(day.availableSlots[0] ?? '');
    }
    if (errors.dayIso || errors.timeSlot) {
      setErrors((prev) => ({ ...prev, dayIso: undefined, timeSlot: undefined }));
    }
  };

  const handleSwitchScheduleMode = (nextMode: ScheduleMode) => {
    setScheduleMode(nextMode);
    setErrors((prev) => ({ ...prev, dayIso: undefined, timeSlot: undefined }));
    setCustomDateError(undefined);
    setCustomTimeError(undefined);

    if (nextMode === 'custom') {
      const bounds = getCustomScheduleBounds(new Date());
      setCustomMinDate(bounds.minDateIso);
      if (!customDate || customDate < bounds.minDateIso) {
        setCustomDate(bounds.defaultDateIso);
        setCustomTime(bounds.defaultTime);
      }
    }
  };

  const handleCustomDateChange = (nextDate: string) => {
    setCustomDate(nextDate);
    const check = validateCustomDateTime(nextDate, customTime, new Date());
    setCustomDateError(check.dateError);
    setCustomTimeError(check.dateError ? undefined : check.timeError);
  };

  const handleCustomTimeChange = (nextTime: string) => {
    setCustomTime(nextTime);
    const check = validateCustomDateTime(customDate, nextTime, new Date());
    setCustomDateError(check.dateError);
    setCustomTimeError(check.timeError);
  };

  const triggerWhatsAppAnchor = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();

    if (scheduleMode === 'custom') {
      const check = validateCustomDateTime(customDate, customTime, now);
      setCustomDateError(check.dateError);
      setCustomTimeError(check.timeError);
      if (check.dateError || check.timeError || !check.formattedDayLabel) return;

      const payload = {
        treatmentLabel: selectedTreatment.label,
        dayLabel: check.formattedDayLabel,
        timeSlot: customTime,
        name,
        email,
      };
      const message = buildWhatsAppBookingMessage(payload);
      const url = buildWhatsAppBookingUrl(payload);
      setReadyHandoff({
        url,
        message,
        dayLabel: check.formattedDayLabel,
        timeLabel: customTime,
      });
      triggerWhatsAppAnchor(url);
      return;
    }

    // Quick 5-day mode
    const freshDays = getAvailableDays(now);
    setDays(freshDays);
    const validation = validateBookingForm(
      {
        treatmentId,
        dayIso,
        timeSlot,
        name,
        email,
      },
      freshDays
    );
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const matchedDay = freshDays.find((d) => d.iso === dayIso) ?? selectedDay;
    const dayLabel = matchedDay?.label ?? dayIso;
    const payload = {
      treatmentLabel: selectedTreatment.label,
      dayLabel,
      timeSlot,
      name,
      email,
    };

    const message = buildWhatsAppBookingMessage(payload);
    const url = buildWhatsAppBookingUrl(payload);

    setReadyHandoff({ url, message, dayLabel, timeLabel: timeSlot });
    triggerWhatsAppAnchor(url);
  };

  const handleCopyMessage = async () => {
    if (!readyHandoff) return;
    try {
      await navigator.clipboard.writeText(readyHandoff.message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  // Interruptible 1:1 Pointer Drag with rubber-banding & velocity handoff
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging.current) return;
    y.stop();
    isDragging.current = true;
    dragStartY.current = e.clientY;
    startSheetY.current = y.get();
    samplesRef.current = [{ y: e.clientY, t: performance.now() }];
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current || dragStartY.current === null) return;
    const rawDelta = startSheetY.current + (e.clientY - dragStartY.current);
    const height = panelRef.current?.offsetHeight ?? 480;

    const nextY = rawDelta < 0 ? rubberband(rawDelta, height, 0.55) : rawDelta;
    y.set(nextY);

    const now = performance.now();
    samplesRef.current.push({ y: e.clientY, t: now });
    if (samplesRef.current.length > 8) {
      samplesRef.current.shift();
    }
  };

  const handlePointerUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    dragStartY.current = null;

    const currentY = y.get();
    const velocity = computePointerVelocity(samplesRef.current);
    const height = panelRef.current?.offsetHeight ?? 520;

    if (resolveSheetDismissal(currentY, velocity, height)) {
      if (reduceMotion) {
        onClose();
        return;
      }
      animate(y, height + 32, {
        type: 'spring',
        bounce: 0,
        duration: 0.3,
        velocity,
        onComplete: () => {
          onClose();
        },
      });
    } else {
      animate(y, 0, {
        type: 'spring',
        bounce: !reduceMotion && Math.abs(velocity) > 450 ? 0.16 : 0,
        duration: 0.36,
        velocity,
      });
    }
  };

  const quickTimeSlots = selectedDay?.timeSlots ?? [];
  const quickTimeGridClass =
    quickTimeSlots.length <= 2 ? 'grid-cols-2' : 'grid-cols-5';

  const headerTitle = readyHandoff
    ? 'Mensagem pronta no WhatsApp'
    : phase === 1
      ? 'Seus dados'
      : scheduleMode === 'custom'
        ? 'Personalizar data e hora'
        : 'Escolha dia e horário';

  const phaseSlideVariants = {
    enter: (dir: 1 | -1) =>
      reduceMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir * 28 },
    center: reduceMotion ? { opacity: 1 } : { opacity: 1, x: 0 },
    exit: (dir: 1 | -1) =>
      reduceMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir * -28 },
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-sheet-title"
          className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6"
        >
          {/* Dimming Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/72 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* iOS Fluid Bottom Sheet (Mobile) / Centered Spring Modal (Desktop) */}
          <motion.div
            ref={panelRef}
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 80, scale: 0.96 }
            }
            animate={
              reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 64, scale: 0.97 }
            }
            transition={
              reduceMotion
                ? { duration: 0.18 }
                : { type: 'spring', bounce: 0, duration: 0.38 }
            }
            style={{ y }}
            className="relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-white/[0.14] bg-[#101014]/96 text-[#FAFAFA] shadow-[0_-16px_64px_rgba(0,0,0,0.65)] backdrop-blur-2xl md:max-w-lg md:rounded-3xl"
          >
            {/* Top specular catch-light edge */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
              aria-hidden="true"
            />

            {/* Draggable Mobile Grab Handle + Wayfinding Header */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'none' }}
              className="cursor-grab active:cursor-grabbing select-none"
            >
              <div className="flex items-center justify-center pt-3 pb-1 md:hidden">
                <span className="h-1.5 w-11 rounded-full bg-white/25" aria-hidden="true" />
              </div>

              <div className="flex items-start justify-between gap-3 px-5 pt-3 pb-3.5 sm:px-6">
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  {!readyHandoff && phase === 2 && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={handleBackToPhaseOne}
                      aria-label="Voltar para seus dados"
                      className="tactile-press mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-[#FAFAFA]/85 hover:text-[#E2C265] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C265]"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#E2C265]">
                      <span className="truncate">Dr. Guilherme Henriques</span>
                      {!readyHandoff && (
                        <>
                          <span aria-hidden="true" className="text-white/30 shrink-0">
                            ·
                          </span>
                          <span className="tabular-nums text-[#FAFAFA]/75 whitespace-nowrap shrink-0">
                            Etapa {phase}/2
                          </span>
                        </>
                      )}
                    </div>
                    <h2
                      id="booking-sheet-title"
                      className="mt-0.5 text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA]"
                    >
                      {headerTitle}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={onClose}
                  aria-label="Fechar agendamento"
                  className="tactile-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-[#FAFAFA]/80 hover:text-[#FAFAFA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C265]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Fluid Apple-style 2-phase progress hairline */}
              {!readyHandoff && (
                <div className="h-[2px] w-full bg-white/[0.08]" aria-hidden="true">
                  <motion.div
                    className="h-full bg-[#E2C265] origin-left"
                    animate={{ scaleX: phase === 1 ? 0.5 : 1 }}
                    transition={
                      reduceMotion
                        ? { duration: 0.15 }
                        : { type: 'spring', bounce: 0, duration: 0.36 }
                    }
                  />
                </div>
              )}
            </div>

            {/* Scrollable Sheet Body */}
            <div
              className="overflow-y-auto overflow-x-hidden px-5 py-5 sm:px-6"
              style={{
                overscrollBehavior: 'contain',
                paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
              }}
            >
              <AnimatePresence mode="wait" custom={phaseDirection}>
                {readyHandoff ? (
                  <motion.div
                    key="whatsapp-ready"
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={
                      reduceMotion
                        ? { duration: 0.16 }
                        : { type: 'spring', bounce: 0, duration: 0.32 }
                    }
                    className="space-y-5 py-1"
                  >
                    <div className="flex items-center gap-3.5 rounded-2xl border border-[#E2C265]/30 bg-[#E2C265]/[0.08] p-4">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E2C265] text-[#09090B]">
                        <Check className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#FAFAFA]">
                          Tudo pronto para enviar, {name.trim()}
                        </p>
                        <p className="mt-0.5 text-xs text-[#FAFAFA]/72">
                          Toque abaixo para abrir o WhatsApp da clínica (
                          {CLINIC_INFO.whatsappFormatted}) com sua mensagem preenchida.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.1] bg-[#16161B] p-4 sm:p-5 space-y-2.5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-[#FAFAFA]/60">Especialidade</span>
                        <span className="font-medium text-[#FAFAFA]">
                          {selectedTreatment.label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#FAFAFA]/60">Dia e horário</span>
                        <span className="font-medium tabular-nums text-[#E2C265]">
                          {readyHandoff.dayLabel} · {readyHandoff.timeLabel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[#FAFAFA]/60">E-mail</span>
                        <span className="truncate font-medium text-[#FAFAFA]">
                          {email.trim()}
                        </span>
                      </div>
                    </div>

                    <a
                      href={readyHandoff.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tactile-press hover-gold-btn hover-underline-cta flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#E2C265] px-6 py-3.5 text-base font-semibold text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAFAFA]"
                    >
                      <span>Abrir no WhatsApp</span>
                      <ArrowUpRight className="cta-arrow h-5 w-5 shrink-0" aria-hidden="true" />
                    </a>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleCopyMessage}
                        className="tactile-press inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[#FAFAFA]/75 hover:text-[#E2C265] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copied ? 'Mensagem copiada' : 'Copiar mensagem'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setReadyHandoff(null)}
                        className="tactile-press inline-flex min-h-[44px] items-center text-xs font-medium text-[#FAFAFA]/65 hover:text-[#FAFAFA] cursor-pointer"
                      >
                        Alterar horário
                      </button>
                    </div>
                  </motion.div>
                ) : phase === 1 ? (
                  /* FASE 1: COLETA DE INFORMAÇÕES */
                  <motion.form
                    key="phase-1"
                    custom={phaseDirection}
                    variants={phaseSlideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={
                      reduceMotion
                        ? { duration: 0.16 }
                        : { type: 'spring', bounce: 0, duration: 0.34 }
                    }
                    onSubmit={handleGoToPhaseTwo}
                    noValidate
                    className="space-y-5"
                  >
                    <fieldset>
                      <legend className="text-xs font-medium tracking-[0.02em] text-[#FAFAFA]/70">
                        Especialidade ou avaliação
                      </legend>
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        {BOOKING_TREATMENT_OPTIONS.map((option) => {
                          const selected = treatmentId === option.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => setTreatmentId(option.id)}
                              className={`tactile-press min-h-[44px] rounded-xl border px-3 py-2.5 text-left text-xs sm:text-sm font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C265] ${
                                selected
                                  ? 'border-[#E2C265] bg-[#E2C265]/14 text-[#E2C265]'
                                  : 'border-white/[0.1] bg-[#16161B] text-[#FAFAFA]/80'
                              }`}
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="space-y-3.5">
                      <div>
                        <label
                          htmlFor="booking-name"
                          className="block text-xs font-medium text-[#FAFAFA]/75"
                        >
                          Seu nome
                        </label>
                        <input
                          id="booking-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          enterKeyHint="next"
                          placeholder="Ex: Mariana Costa"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) {
                              setErrors((prev) => ({ ...prev, name: undefined }));
                            }
                          }}
                          aria-invalid={Boolean(errors.name)}
                          className={`mt-1.5 w-full min-h-[48px] rounded-xl border bg-[#16161B] px-3.5 py-2.5 text-base text-[#FAFAFA] placeholder:text-[#FAFAFA]/35 focus:outline-none focus:ring-2 focus:ring-[#E2C265] ${
                            errors.name ? 'border-red-400' : 'border-white/[0.14]'
                          }`}
                        />
                        {errors.name && (
                          <p role="alert" className="mt-1.5 text-xs text-red-400">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="booking-email"
                          className="block text-xs font-medium text-[#FAFAFA]/75"
                        >
                          Seu e-mail
                        </label>
                        <input
                          id="booking-email"
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          enterKeyHint="next"
                          placeholder="voce@email.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) {
                              setErrors((prev) => ({ ...prev, email: undefined }));
                            }
                          }}
                          aria-invalid={Boolean(errors.email)}
                          className={`mt-1.5 w-full min-h-[48px] rounded-xl border bg-[#16161B] px-3.5 py-2.5 text-base text-[#FAFAFA] placeholder:text-[#FAFAFA]/35 focus:outline-none focus:ring-2 focus:ring-[#E2C265] ${
                            errors.email ? 'border-red-400' : 'border-white/[0.14]'
                          }`}
                        />
                        {errors.email && (
                          <p role="alert" className="mt-1.5 text-xs text-red-400">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="tactile-press hover-gold-btn flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#E2C265] px-6 py-3.5 text-base font-semibold text-[#09090B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAFAFA]"
                    >
                      <span>Escolher dia e horário</span>
                      <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                    </button>
                  </motion.form>
                ) : (
                  /* FASE 2: AGENDAMENTO (PRÓXIMOS 5 DIAS OU PERSONALIZAR DATA E HORA) */
                  <motion.form
                    key={`phase-2-${scheduleMode}`}
                    custom={phaseDirection}
                    variants={phaseSlideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={
                      reduceMotion
                        ? { duration: 0.16 }
                        : { type: 'spring', bounce: 0, duration: 0.34 }
                    }
                    onSubmit={handleConfirmSchedule}
                    noValidate
                    className="space-y-5"
                  >
                    {/* Quiet patient summary strip */}
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#16161B]/80 px-3.5 py-2.5 text-xs text-[#FAFAFA]/72">
                      <span className="truncate font-medium text-[#FAFAFA]">
                        {name.trim()}
                      </span>
                      <span className="shrink-0 text-[#E2C265]">
                        {selectedTreatment.label}
                      </span>
                    </div>

                    {scheduleMode === 'quick' ? (
                      <>
                        {/* Quick 5-day selector: Today ALWAYS included (except Sunday) */}
                        <fieldset>
                          <div className="flex items-baseline justify-between gap-2">
                            <legend className="text-xs font-medium tracking-[0.02em] text-[#FAFAFA]/70">
                              Próximos 5 dias
                            </legend>
                            <span className="text-[11px] text-[#FAFAFA]/45">
                              São Paulo · Exceto domingo
                            </span>
                          </div>
                          <div className="mt-2.5 grid grid-cols-5 gap-2">
                            {days.map((day) => {
                              const selected = dayIso === day.iso;
                              return (
                                <button
                                  key={day.iso}
                                  type="button"
                                  aria-pressed={selected}
                                  aria-label={day.label}
                                  onClick={() => handleSelectDay(day)}
                                  className={`tactile-press flex min-h-[58px] flex-col items-center justify-center rounded-xl border px-1 py-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C265] ${
                                    selected
                                      ? 'border-[#E2C265] bg-[#E2C265] text-[#09090B]'
                                      : day.hasAvailableSlots
                                        ? 'border-white/[0.1] bg-[#16161B] text-[#FAFAFA]'
                                        : 'border-white/[0.06] bg-[#16161B]/60 text-[#FAFAFA]/45'
                                  }`}
                                >
                                  <span
                                    className={`text-[11px] font-medium ${
                                      selected
                                        ? 'text-[#09090B]/80'
                                        : day.isToday
                                          ? 'text-[#E2C265]'
                                          : 'text-[#FAFAFA]/55'
                                    }`}
                                  >
                                    {day.chipTopLabel}
                                  </span>
                                  <span className="mt-0.5 text-base font-semibold tabular-nums">
                                    {day.dayNumber}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {errors.dayIso && (
                            <p role="alert" className="mt-1.5 text-xs text-red-400">
                              {errors.dayIso}
                            </p>
                          )}
                        </fieldset>

                        {/* Time slots: past times on Today rendered visibly disabled */}
                        <fieldset>
                          <div className="flex items-baseline justify-between gap-2">
                            <legend className="text-xs font-medium tracking-[0.02em] text-[#FAFAFA]/70">
                              Horário
                            </legend>
                            {selectedDay?.isSaturday ? (
                              <span className="text-[11px] font-medium text-[#E2C265]">
                                Sábado · atendimento pela manhã
                              </span>
                            ) : selectedDay?.isToday && !selectedDay.hasAvailableSlots ? (
                              <span className="text-[11px] font-medium text-amber-300/90">
                                Expediente de hoje encerrado
                              </span>
                            ) : null}
                          </div>

                          <div className={`mt-2.5 grid ${quickTimeGridClass} gap-2`}>
                            {quickTimeSlots.map((slot) => {
                              const selected =
                                !slot.disabled && timeSlot === slot.time;
                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  disabled={slot.disabled}
                                  aria-pressed={selected}
                                  onClick={() => {
                                    if (slot.disabled) return;
                                    setTimeSlot(slot.time);
                                    if (errors.timeSlot) {
                                      setErrors((prev) => ({
                                        ...prev,
                                        timeSlot: undefined,
                                      }));
                                    }
                                  }}
                                  className={`tactile-press flex min-h-[44px] items-center justify-center rounded-xl border px-1 py-2 text-xs sm:text-sm font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C265] ${
                                    slot.disabled
                                      ? 'border-white/[0.06] bg-[#141418] text-[#FAFAFA]/28 line-through cursor-not-allowed'
                                      : selected
                                        ? 'border-[#E2C265] bg-[#E2C265]/16 text-[#E2C265] cursor-pointer'
                                        : 'border-white/[0.1] bg-[#16161B] text-[#FAFAFA]/85 cursor-pointer'
                                  }`}
                                >
                                  {slot.time}
                                </button>
                              );
                            })}
                          </div>

                          {selectedDay?.isToday && !selectedDay.hasAvailableSlots && (
                            <p className="mt-2 text-xs text-[#FAFAFA]/60">
                              Os horários de hoje já passaram. Selecione outro dia acima ou personalize uma data futura.
                            </p>
                          )}
                          {errors.timeSlot && (
                            <p role="alert" className="mt-1.5 text-xs text-red-400">
                              {errors.timeSlot}
                            </p>
                          )}
                        </fieldset>

                        {/* Dedicated button to open Custom Date & Time mode */}
                        <button
                          type="button"
                          onClick={() => handleSwitchScheduleMode('custom')}
                          className="tactile-press flex min-h-[46px] w-full items-center justify-between rounded-xl border border-white/[0.12] bg-white/[0.03] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#FAFAFA]/88 hover:border-[#E2C265]/50 hover:text-[#E2C265] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C265]"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <CalendarClock
                              className="h-4 w-4 text-[#E2C265] shrink-0"
                              aria-hidden="true"
                            />
                            <span>Personalizar data e hora</span>
                          </span>
                          <ArrowRight className="h-4 w-4 opacity-70 shrink-0" aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      /* CUSTOM DATE & TIME MODE */
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#FAFAFA]/70">
                            Escolha qualquer data futura (exceto domingo)
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSwitchScheduleMode('quick')}
                            className="tactile-press text-xs font-medium text-[#E2C265] hover:text-[#FAFAFA] whitespace-nowrap cursor-pointer"
                          >
                            Ver próximos 5 dias
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="custom-booking-date"
                              className="block text-xs font-medium text-[#FAFAFA]/75"
                            >
                              Data preferida
                            </label>
                            <input
                              id="custom-booking-date"
                              name="customDate"
                              type="date"
                              min={customMinDate}
                              value={customDate}
                              onChange={(e) => handleCustomDateChange(e.target.value)}
                              aria-invalid={Boolean(customDateError)}
                              className={`mt-1.5 w-full min-h-[48px] rounded-xl border bg-[#16161B] px-3.5 py-2.5 text-base tabular-nums text-[#FAFAFA] [color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-[#E2C265] ${
                                customDateError
                                  ? 'border-red-400'
                                  : 'border-white/[0.14]'
                              }`}
                            />
                            {customDateError && (
                              <p role="alert" className="mt-1.5 text-xs text-red-400">
                                {customDateError}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="custom-booking-time"
                              className="block text-xs font-medium text-[#FAFAFA]/75"
                            >
                              Horário preferido
                            </label>
                            <input
                              id="custom-booking-time"
                              name="customTime"
                              type="time"
                              min={customLimits.minTime}
                              max={customLimits.maxTime}
                              disabled={
                                customLimits.isSunday ||
                                customLimits.isPastDate ||
                                customLimits.isTodayClosed
                              }
                              value={customTime}
                              onChange={(e) => handleCustomTimeChange(e.target.value)}
                              aria-invalid={Boolean(customTimeError)}
                              className={`mt-1.5 w-full min-h-[48px] rounded-xl border bg-[#16161B] px-3.5 py-2.5 text-base tabular-nums text-[#FAFAFA] [color-scheme:dark] disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#E2C265] ${
                                customTimeError
                                  ? 'border-red-400'
                                  : 'border-white/[0.14]'
                              }`}
                            />
                            {customTimeError && (
                              <p role="alert" className="mt-1.5 text-xs text-red-400">
                                {customTimeError}
                              </p>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-[#FAFAFA]/58">
                          {customLimits.businessHoursLabel} · Horário de São Paulo
                        </p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={
                        scheduleMode === 'quick' &&
                        Boolean(selectedDay?.isToday && !selectedDay.hasAvailableSlots)
                      }
                      className="tactile-press hover-gold-btn hover-underline-cta flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#E2C265] px-6 py-3.5 text-base font-semibold text-[#09090B] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAFAFA]"
                    >
                      <span>Enviar pelo WhatsApp</span>
                      <ArrowUpRight className="cta-arrow h-5 w-5 shrink-0" aria-hidden="true" />
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
