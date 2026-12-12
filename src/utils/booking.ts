import { CLINIC_INFO } from '../data/clinicData';

export const CLINIC_TIMEZONE = 'America/Sao_Paulo';

export const WEEKDAY_TIME_SLOTS = [
  '09:00',
  '10:30',
  '14:00',
  '16:00',
  '18:00',
] as const;

export const SATURDAY_TIME_SLOTS = ['09:00', '10:30'] as const;

export const CLINIC_HOURS = {
  weekdayOpen: '09:00',
  weekdayClose: '18:00',
  saturdayOpen: '09:00',
  saturdayClose: '12:00',
} as const;

export const BOOKING_TIME_SLOTS = WEEKDAY_TIME_SLOTS;

export type BookingTimeSlot = (typeof WEEKDAY_TIME_SLOTS)[number];

export interface SaoPauloClock {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
}

export interface TimeSlotOption {
  time: string;
  disabled: boolean;
}

export interface DaySlot {
  iso: string;
  dayOfWeek: number; // 1 (Mon) to 6 (Sat); never 0 (Sun)
  weekdayShort: string;
  chipTopLabel: string;
  dayNumber: string;
  monthShort: string;
  label: string;
  isToday: boolean;
  isSaturday: boolean;
  timeSlots: TimeSlotOption[];
  availableSlots: string[];
  hasAvailableSlots: boolean;
}

export interface PhaseOneData {
  name: string;
  email: string;
}

export interface PhaseOneErrors {
  name?: string;
  email?: string;
}

export interface BookingFormData {
  treatmentId: string;
  dayIso: string;
  timeSlot: string;
  name: string;
  email: string;
}

export interface BookingValidationErrors {
  name?: string;
  email?: string;
  dayIso?: string;
  timeSlot?: string;
}

export interface CustomDateTimeValidation {
  dateError?: string;
  timeError?: string;
  formattedDayLabel?: string;
}

export interface CustomScheduleBounds {
  todayIso: string;
  minDateIso: string;
  defaultDateIso: string;
  defaultTime: string;
  todayHasCustomTimeLeft: boolean;
}

export interface CustomTimeLimits {
  isPastDate: boolean;
  isSunday: boolean;
  isToday: boolean;
  isTodayClosed: boolean;
  isSaturday: boolean;
  minTime: string;
  maxTime: string;
  businessHoursLabel: string;
}

const WEEKDAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIsoFromUtc(d: Date): string {
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

function parseIsoToUtcNoon(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [year, month, day] = iso.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return d;
}

function parseTimeToMinutes(timeStr: string): number | null {
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return null;
  const [h, m] = timeStr.split(':').map(Number);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function minutesToTimeStr(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

/**
 * Extracts exact current date & 24h time in São Paulo (America/Sao_Paulo),
 * independent of the visitor's local device timezone.
 */
export function getSaoPauloClock(baseDate: Date = new Date()): SaoPauloClock {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: CLINIC_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(baseDate);
  const read = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    hour: read('hour'),
    minute: read('minute'),
  };
}

export function getSaoPauloTodayIso(baseDate: Date = new Date()): string {
  const sp = getSaoPauloClock(baseDate);
  return `${sp.year}-${pad2(sp.month)}-${pad2(sp.day)}`;
}

/**
 * Formats an ISO date string into a readable Portuguese label (e.g. "Hoje (Sex, 11 Dez)" or "Sáb, 12 Dez").
 */
export function formatDayLabel(iso: string, todayIso?: string): string {
  const parsed = parseIsoToUtcNoon(iso);
  if (!parsed) return iso;
  const weekdayShort = WEEKDAYS_PT[parsed.getUTCDay()];
  const dayNumber = pad2(parsed.getUTCDate());
  const monthShort = MONTHS_PT[parsed.getUTCMonth()];
  const baseLabel = `${weekdayShort}, ${dayNumber} ${monthShort}`;
  return todayIso && iso === todayIso ? `Hoje (${baseLabel})` : baseLabel;
}

/**
 * Builds the time slot list for a quick-pick day (Mon–Sat), explicitly flagging
 * any slot that is <= current São Paulo time on today as disabled (non-clickable).
 */
export function buildTimeSlotsForDay(
  dayOfWeek: number,
  isToday: boolean,
  clock: SaoPauloClock
): TimeSlotOption[] {
  if (dayOfWeek === 0) return [];
  const baseSlots: readonly string[] =
    dayOfWeek === 6 ? SATURDAY_TIME_SLOTS : WEEKDAY_TIME_SLOTS;

  const nowMinutes = clock.hour * 60 + clock.minute;

  return baseSlots.map((time) => {
    const slotMinutes = parseTimeToMinutes(time) ?? 0;
    const disabled = isToday && slotMinutes <= nowMinutes;
    return { time, disabled };
  });
}

/**
 * Returns the next 5 clinic days starting from TODAY in São Paulo time,
 * always skipping Sundays. TODAY is always included (unless Sunday), even when
 * its time slots have already passed—those slots are returned as disabled: true.
 */
export function getAvailableDays(baseDate: Date = new Date()): DaySlot[] {
  const clock = getSaoPauloClock(baseDate);
  const todayIso = `${clock.year}-${pad2(clock.month)}-${pad2(clock.day)}`;
  const slots: DaySlot[] = [];

  const cursor = new Date(Date.UTC(clock.year, clock.month - 1, clock.day, 12, 0, 0));
  let offset = 0;

  while (slots.length < 5 && offset < 14) {
    const dayOfWeek = cursor.getUTCDay();
    const isToday = offset === 0;

    if (dayOfWeek !== 0) {
      const iso = formatIsoFromUtc(cursor);
      const timeSlots = buildTimeSlotsForDay(dayOfWeek, isToday, clock);
      const availableSlots = timeSlots.filter((s) => !s.disabled).map((s) => s.time);

      slots.push({
        iso,
        dayOfWeek,
        weekdayShort: WEEKDAYS_PT[dayOfWeek],
        chipTopLabel: isToday ? 'Hoje' : WEEKDAYS_PT[dayOfWeek],
        dayNumber: pad2(cursor.getUTCDate()),
        monthShort: MONTHS_PT[cursor.getUTCMonth()],
        label: formatDayLabel(iso, todayIso),
        isToday,
        isSaturday: dayOfWeek === 6,
        timeSlots,
        availableSlots,
        hasAvailableSlots: availableSlots.length > 0,
      });
    }

    cursor.setUTCDate(cursor.getUTCDate() + 1);
    offset += 1;
  }

  return slots;
}

/**
 * Picks the first day in the 5-day window that has at least 1 non-disabled slot,
 * so after clinic hours Hoje stays visible with disabled slots while the next
 * valid clinic day is automatically pre-selected.
 */
export function getDefaultQuickSelection(days: DaySlot[]): {
  dayIso: string;
  timeSlot: string;
} {
  const firstOpenDay = days.find((d) => d.hasAvailableSlots) ?? days[0];
  return {
    dayIso: firstOpenDay?.iso ?? '',
    timeSlot: firstOpenDay?.availableSlots[0] ?? '',
  };
}

/**
 * Computes bounds & default values for the custom date/time picker in São Paulo time.
 * Mirrors the quick-pick rule: if today's business hours have already ended,
 * starts pre-selected and bounded from the next valid clinic day.
 */
export function getCustomScheduleBounds(
  baseDate: Date = new Date()
): CustomScheduleBounds {
  const clock = getSaoPauloClock(baseDate);
  const todayIso = `${clock.year}-${pad2(clock.month)}-${pad2(clock.day)}`;
  const cursor = new Date(Date.UTC(clock.year, clock.month - 1, clock.day, 12, 0, 0));
  const todayDow = cursor.getUTCDay();
  const nowMinutes = clock.hour * 60 + clock.minute;

  const todayCloseMinutes =
    todayDow === 6
      ? (parseTimeToMinutes(CLINIC_HOURS.saturdayClose) ?? 720)
      : (parseTimeToMinutes(CLINIC_HOURS.weekdayClose) ?? 1080);

  const todayHasCustomTimeLeft = todayDow !== 0 && nowMinutes < todayCloseMinutes;

  let defaultDateIso = todayIso;
  let defaultTime: string = CLINIC_HOURS.weekdayOpen;

  if (todayHasCustomTimeLeft) {
    const openMinutes =
      todayDow === 6
        ? (parseTimeToMinutes(CLINIC_HOURS.saturdayOpen) ?? 540)
        : (parseTimeToMinutes(CLINIC_HOURS.weekdayOpen) ?? 540);
    // Next clean 15-minute mark strictly after current São Paulo time, clamped to close
    const nextQuarter = Math.ceil((nowMinutes + 1) / 15) * 15;
    const candidate = Math.max(openMinutes, nextQuarter);
    defaultTime = minutesToTimeStr(Math.min(candidate, todayCloseMinutes));
  } else {
    // Advance to next non-Sunday day
    do {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    } while (cursor.getUTCDay() === 0);
    defaultDateIso = formatIsoFromUtc(cursor);
    defaultTime =
      cursor.getUTCDay() === 6
        ? CLINIC_HOURS.saturdayOpen
        : CLINIC_HOURS.weekdayOpen;
  }

  return {
    todayIso,
    minDateIso: todayHasCustomTimeLeft ? todayIso : defaultDateIso,
    defaultDateIso,
    defaultTime,
    todayHasCustomTimeLeft,
  };
}

/**
 * Returns live dynamic min/max time constraints for a given custom date ISO.
 */
export function getCustomTimeLimits(
  dateIso: string,
  baseDate: Date = new Date()
): CustomTimeLimits {
  const clock = getSaoPauloClock(baseDate);
  const todayIso = `${clock.year}-${pad2(clock.month)}-${pad2(clock.day)}`;
  const parsed = parseIsoToUtcNoon(dateIso);
  const dow = parsed ? parsed.getUTCDay() : 1;
  const isPastDate = Boolean(dateIso && dateIso < todayIso);
  const isSunday = dow === 0;
  const isSaturday = dow === 6;
  const isToday = dateIso === todayIso;

  const openTime = isSaturday
    ? CLINIC_HOURS.saturdayOpen
    : CLINIC_HOURS.weekdayOpen;
  const maxTime = isSaturday
    ? CLINIC_HOURS.saturdayClose
    : CLINIC_HOURS.weekdayClose;

  const openMinutes = parseTimeToMinutes(openTime) ?? 540;
  const maxMinutes = parseTimeToMinutes(maxTime) ?? 1080;
  const nowMinutes = clock.hour * 60 + clock.minute;

  const isTodayClosed = isToday && !isSunday && nowMinutes >= maxMinutes;

  let minTime: string = openTime;
  if (isToday && !isSunday && !isTodayClosed) {
    const earliestToday = Math.max(openMinutes, nowMinutes + 1);
    minTime = minutesToTimeStr(Math.min(earliestToday, maxMinutes));
  }

  const businessHoursLabel = isSunday
    ? 'Fechado aos domingos'
    : isSaturday
      ? `Sábado · ${openTime} às ${maxTime}`
      : `Seg a Sex · ${openTime} às ${maxTime}`;

  return {
    isPastDate,
    isSunday,
    isToday,
    isTodayClosed,
    isSaturday,
    minTime,
    maxTime,
    businessHoursLabel,
  };
}

/**
 * Strictly validates custom date + time against São Paulo current clock,
 * blocking past dates, Sundays, closed today, past/current hours on today,
 * and times outside clinic business hours.
 */
export function validateCustomDateTime(
  dateIso: string,
  timeStr: string,
  baseDate: Date = new Date()
): CustomDateTimeValidation {
  const clock = getSaoPauloClock(baseDate);
  const todayIso = `${clock.year}-${pad2(clock.month)}-${pad2(clock.day)}`;
  const parsedDate = parseIsoToUtcNoon(dateIso);

  if (!dateIso || !parsedDate) {
    return { dateError: 'Selecione uma data válida.' };
  }

  if (dateIso < todayIso) {
    return {
      dateError: 'Não é possível selecionar datas anteriores ao dia atual.',
    };
  }

  const dow = parsedDate.getUTCDay();
  if (dow === 0) {
    return {
      dateError: 'Aos domingos a clínica não funciona. Escolha de segunda a sábado.',
    };
  }

  const isToday = dateIso === todayIso;
  const isSaturday = dow === 6;
  const openMinutes =
    parseTimeToMinutes(
      isSaturday ? CLINIC_HOURS.saturdayOpen : CLINIC_HOURS.weekdayOpen
    ) ?? 540;
  const closeMinutes =
    parseTimeToMinutes(
      isSaturday ? CLINIC_HOURS.saturdayClose : CLINIC_HOURS.weekdayClose
    ) ?? 1080;
  const nowMinutes = clock.hour * 60 + clock.minute;

  if (isToday && nowMinutes >= closeMinutes) {
    return {
      dateError:
        'O expediente de hoje já foi encerrado. Escolha a partir do próximo dia útil.',
    };
  }

  const timeMinutes = parseTimeToMinutes(timeStr);
  if (timeMinutes === null) {
    return { timeError: 'Informe um horário válido.' };
  }

  if (isToday && timeMinutes <= nowMinutes) {
    return {
      timeError:
        'Para hoje, escolha um horário posterior à hora atual de São Paulo.',
    };
  }

  if (timeMinutes < openMinutes || timeMinutes > closeMinutes) {
    return {
      timeError: isSaturday
        ? 'Aos sábados o atendimento é apenas pela manhã (09:00 às 12:00).'
        : 'Escolha um horário dentro do expediente (09:00 às 18:00).',
    };
  }

  return {
    formattedDayLabel: formatDayLabel(dateIso, todayIso),
  };
}

/**
 * Validates standard email format without over-restricting modern TLDs.
 */
export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

/**
 * Validates Phase 1 (information collection: name + email) before advancing to scheduling.
 */
export function validatePhaseOne(data: PhaseOneData): PhaseOneErrors {
  const errors: PhaseOneErrors = {};
  if (data.name.trim().length < 2) {
    errors.name = 'Informe seu nome completo para continuar.';
  }
  if (!isValidEmail(data.email)) {
    errors.email = 'Informe um e-mail válido, ex: voce@email.com.';
  }
  return errors;
}

/**
 * Validates complete quick-pick booking form without silent fallback substitution.
 */
export function validateBookingForm(
  data: BookingFormData,
  availableDays?: DaySlot[]
): BookingValidationErrors {
  const errors: BookingValidationErrors = {
    ...validatePhaseOne({ name: data.name, email: data.email }),
  };

  if (!data.dayIso) {
    errors.dayIso = 'Selecione uma data preferida.';
  }

  if (!data.timeSlot) {
    errors.timeSlot = 'Selecione um horário disponível.';
  } else if (availableDays) {
    const matchedDay = availableDays.find((d) => d.iso === data.dayIso);
    if (!matchedDay) {
      errors.dayIso = 'Selecione uma data disponível.';
    } else if (!matchedDay.availableSlots.includes(data.timeSlot)) {
      errors.timeSlot = matchedDay.isToday && !matchedDay.hasAvailableSlots
        ? 'Expediente de hoje encerrado — selecione outro dia.'
        : 'Selecione um horário disponível para este dia.';
    }
  }

  return errors;
}

export interface WhatsAppMessagePayload {
  treatmentLabel: string;
  dayLabel: string;
  timeSlot: string;
  name: string;
  email: string;
}

/**
 * Builds the official pre-filled WhatsApp message starting with the clinic's default greeting.
 */
export function buildWhatsAppBookingMessage(payload: WhatsAppMessagePayload): string {
  const cleanName = payload.name.trim();
  const cleanEmail = payload.email.trim();

  return [
    CLINIC_INFO.defaultWhatsappMessage,
    '',
    `Nome: ${cleanName}`,
    `E-mail: ${cleanEmail}`,
    `Especialidade: ${payload.treatmentLabel}`,
    `Dia preferido: ${payload.dayLabel}`,
    `Horário preferido: ${payload.timeSlot}`,
  ].join('\n');
}

/**
 * Builds the official WhatsApp deep-link URL for Clínica Dr. Guilherme Henriques (+55 11 99215-9417).
 */
export function buildWhatsAppBookingUrl(
  payload?: WhatsAppMessagePayload,
  phoneDigits: string = CLINIC_INFO.whatsappDigits
): string {
  const message = payload
    ? buildWhatsAppBookingMessage(payload)
    : CLINIC_INFO.defaultWhatsappMessage;

  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}

/**
 * Velocity-aware mobile bottom-sheet dismissal (Emil Kowalski gesture rule).
 */
export function shouldDismissSheet(
  dragDistancePx: number,
  elapsedMs: number,
  thresholdPx: number = 110
): boolean {
  if (dragDistancePx <= 0) return false;
  if (dragDistancePx >= thresholdPx) return true;
  if (elapsedMs <= 0) return false;
  const velocity = dragDistancePx / elapsedMs;
  return velocity > 0.11 && dragDistancePx > 24;
}
