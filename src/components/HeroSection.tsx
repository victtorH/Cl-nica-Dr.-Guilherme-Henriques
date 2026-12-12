import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { CLINIC_INFO, IMAGES } from '../data/clinicData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onOpenBooking: (treatmentId?: string) => void;
}

const MARQUEE_ITEMS = [
  'DR. GUILHERME HENRIQUES',
  'ODONTOLOGIA ESTÉTICA',
  'REABILITAÇÃO ORAL',
  'TODAS AS ESPECIALIDADES',
  'AV. IMIRIM · SÃO PAULO',
];

export function HeroSection({ onOpenBooking }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const rawScrollY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const rawScrollRotate = useTransform(scrollYProgress, [0, 1], [-6, -2.5]);
  const smoothScrollY = useSpring(rawScrollY, { stiffness: 180, damping: 28, mass: 0.8 });
  const smoothScrollRotate = useSpring(rawScrollRotate, { stiffness: 180, damping: 28, mass: 0.8 });

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const springTiltX = useSpring(tiltX, { stiffness: 220, damping: 26 });
  const springTiltY = useSpring(tiltY, { stiffness: 220, damping: 26 });

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tiltX.set(nx * 10);
    tiltY.set(ny * 8);
  };

  const handleCardPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <section
      ref={sectionRef}
      id="topo"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[#F6F7F9] text-[#09090B] pt-14 md:pt-16"
    >
      {/* Porcelain-White Editorial Stage */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 pb-6 pt-4 sm:px-6 sm:pt-7 lg:px-8 lg:pb-10 lg:pt-8">
        {/* Quiet Apple-style micro-credits row (unboxed text, zero pills) */}
        <div className="hero-deco flex items-center justify-between gap-4 text-[11px] sm:text-xs font-medium tracking-[0.04em] text-[#09090B]/60">
          <span>Odontologia Estética e Reabilitadora</span>
          <span className="hidden md:inline tracking-[0.16em] font-semibold text-[#09090B]/80">
            DR. GUILHERME HENRIQUES
          </span>
          <span className="whitespace-nowrap">{CLINIC_INFO.locationShort}</span>
        </div>

        {/* 3-LAYER OVERLAPPING DEPTH COMPOSITION */}
        <div className="relative my-auto flex flex-col items-center pt-3 pb-2 sm:pt-5">
          {/* LAYER 1 (Back): Giant Optical Display Headline */}
          <div className="hero-lead relative z-0 w-full text-center select-none">
            <h1 className="apple-display text-balance font-bold text-[#09090B] text-[clamp(2.55rem,11.2vw,6.4rem)]">
              <span className="block">Transformando</span>
              <span className="block">
                o seu <span className="text-[#8D6E22]">sorriso</span>
              </span>
            </h1>
          </div>

          {/* LAYER 2 (Front): Tilted Floating Frosted-Glass Card with Attached Tooth Sculpture */}
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.95 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            transition={
              reduceMotion
                ? { duration: 0.2 }
                : { type: 'spring', bounce: 0, duration: 0.55, delay: 0.06 }
            }
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            className="relative z-20 -mt-3 -mb-16 sm:-mt-8 sm:-mb-24 lg:-mt-10 lg:-mb-28 w-[224px] sm:w-[286px] lg:w-[324px]"
          >
            <motion.div
              style={
                reduceMotion
                  ? { transform: 'rotate(-6.5deg)' }
                  : {
                      y: smoothScrollY,
                      rotate: smoothScrollRotate,
                      x: springTiltX,
                    }
              }
              className="will-change-transform"
            >
              <motion.div
                style={reduceMotion ? undefined : { y: springTiltY }}
                className="apple-glass-card relative overflow-hidden rounded-[26px] sm:rounded-[32px] p-2 sm:p-2.5"
              >
                <div className="relative aspect-[4/3.65] w-full overflow-hidden rounded-[20px] sm:rounded-[24px] bg-[#EEF2F5]">
                  <ResilientImage
                    src={IMAGES.heroToothGlass}
                    alt="Escultura minimalista de dente em porcelana clara sobre plano de vidro translúcido"
                    loading="eager"
                    fetchPriority="high"
                    className="h-full w-full object-cover object-center scale-[1.06]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[24px] ring-1 ring-inset ring-black/[0.06]"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 px-2 pb-0.5 text-[11px] font-medium tracking-[0.02em] text-[#09090B]/75">
                  <span className="whitespace-nowrap">Estética Oral</span>
                  <span className="whitespace-nowrap font-semibold text-[#8D6E22]">
                    Pré-Inauguração
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* LAYER 3 (Base Stage): Rounded Obsidian Showcase Container with Gold Thumb-Zone CTA */}
          <div className="hero-support-2 relative z-10 w-full overflow-hidden rounded-[28px] sm:rounded-[36px] bg-[#09090B] text-[#FAFAFA] px-5 pb-6 pt-22 sm:px-8 sm:pb-8 sm:pt-30 lg:px-12 lg:pb-10 lg:pt-32 shadow-[0_28px_64px_-24px_rgba(9,9,11,0.34)]">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E2C265]/40 to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute left-1/2 top-0 h-40 w-[420px] -translate-x-1/2 rounded-full bg-[#E2C265]/[0.07] blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-lg text-center lg:text-left">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs text-[#FAFAFA]/70">
                  <span className="font-semibold tracking-[0.14em] text-[#E2C265]">
                    PRÉ-INAUGURAÇÃO
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{CLINIC_INFO.locationDisplay}</span>
                </div>

                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#FAFAFA]/85">
                  {CLINIC_INFO.tagline} Todas as especialidades odontológicas com cuidado completo e
                  humanizado.
                </p>
              </div>

              <div className="flex flex-col items-center lg:items-end gap-2 w-full lg:w-auto shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenBooking('avaliacao')}
                  className="tactile-press hover-gold-btn hover-underline-cta flex min-h-[54px] w-full lg:w-auto items-center justify-between lg:justify-center gap-4 rounded-2xl bg-[#E2C265] px-6 py-3.5 text-base font-semibold text-[#09090B] shadow-lg shadow-black/40 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAFAFA]"
                >
                  <span className="whitespace-nowrap">Agendar Consulta</span>
                  <ArrowUpRight className="cta-arrow h-5 w-5 shrink-0" aria-hidden="true" />
                </button>
                <p className="text-[11px] sm:text-xs text-[#FAFAFA]/60 tracking-[0.01em] text-center lg:text-right">
                  Em breve, data de inauguração · Confirmação via WhatsApp
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Marquee Transition into Dark Obsidian Sections */}
      <div
        className="relative z-10 border-t border-white/[0.08] bg-[#09090B] py-3.5 overflow-hidden"
        aria-hidden="true"
      >
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10 pr-10">
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="text-xs font-medium tracking-[0.26em] text-[#FAFAFA]/45 whitespace-nowrap"
                >
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
