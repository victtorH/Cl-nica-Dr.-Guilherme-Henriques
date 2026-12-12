import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  CLINIC_INFO,
  IMAGES,
  PRECISION_PILLARS,
  PRE_LAUNCH_PILLARS,
} from '../data/clinicData';
import { ResilientImage } from './ResilientImage';

interface PrecisionSectionProps {
  onOpenBooking: (treatmentId?: string) => void;
}

export function PrecisionSection({ onOpenBooking }: PrecisionSectionProps) {
  const [activeTab, setActiveTab] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const activeBtnRef = useRef<HTMLButtonElement>(null);
  const [clipInset, setClipInset] = useState('inset(0px 66.66% 0px 0px round 10px)');

  useEffect(() => {
    const updateClip = () => {
      const container = containerRef.current;
      const btn = activeBtnRef.current;
      if (!container || !btn) return;

      const totalW = container.offsetWidth;
      if (totalW <= 0) return;

      const leftPct = (btn.offsetLeft / totalW) * 100;
      const rightPct = 100 - ((btn.offsetLeft + btn.offsetWidth) / totalW) * 100;
      setClipInset(
        `inset(0px ${Math.max(0, rightPct).toFixed(2)}% 0px ${Math.max(0, leftPct).toFixed(2)}% round 10px)`
      );
    };

    updateClip();
    window.addEventListener('resize', updateClip);
    return () => window.removeEventListener('resize', updateClip);
  }, [activeTab]);

  const currentPillar = PRECISION_PILLARS[activeTab];

  return (
    <section
      id="precisao"
      className="bg-[#FAFAF9] text-[#09090B] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Left: Innovative 3D Optical Scan Sculpture Visual */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-black/[0.08] bg-[#F2F2EF]">
              <div className="aspect-[4/3] sm:aspect-[4/4.2] w-full overflow-hidden">
                <ResilientImage
                  src={IMAGES.methodScan}
                  alt="Escultura de dente branco sobre pedra com linhas douradas de escaneamento óptico 3D"
                  className="h-full w-full object-cover object-center"
                />
              </div>

              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl bg-[#09090B]/88 px-4 py-3 text-[#FAFAFA] backdrop-blur-md">
                <span className="text-xs text-[#FAFAFA]/72">
                  {currentPillar.metricCaption}
                </span>
                <span className="text-lg font-semibold tabular-nums text-[#E2C265]">
                  {currentPillar.metric}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Crisp 3-Step Method Switcher */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#8D6E22]">
              Método &amp; Cuidado
            </p>
            <h2 className="mt-2.5 text-balance text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[-0.03em] leading-[1.06] text-[#09090B]">
              Excelência em cada detalhe.
            </h2>

            {/* Clip-path animated segmented control */}
            <div
              ref={containerRef}
              role="tablist"
              aria-label="Pilares do atendimento clínico"
              className="relative mt-7 grid grid-cols-3 rounded-xl bg-[#EFEFED] p-1 border border-black/[0.06]"
            >
              {PRECISION_PILLARS.map((pillar, idx) => (
                <button
                  key={pillar.id}
                  ref={idx === activeTab ? activeBtnRef : null}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeTab}
                  aria-controls={`panel-${pillar.id}`}
                  onClick={() => setActiveTab(idx)}
                  className="tactile-press relative z-10 min-h-[44px] rounded-[10px] px-2 py-2 text-xs sm:text-sm font-medium text-[#09090B]/70 whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
                >
                  {pillar.tabLabel}
                </button>
              ))}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-1 z-20 grid grid-cols-3 bg-[#09090B] text-[#FAFAFA]"
                style={{
                  clipPath: clipInset,
                  transition: 'clip-path 260ms var(--ease-out)',
                }}
              >
                {PRECISION_PILLARS.map((pillar) => (
                  <div
                    key={`active-${pillar.id}`}
                    className="flex min-h-[44px] items-center justify-center px-2 py-2 text-xs sm:text-sm font-semibold text-[#E2C265] whitespace-nowrap truncate"
                  >
                    {pillar.tabLabel}
                  </div>
                ))}
              </div>
            </div>

            <div
              id={`panel-${currentPillar.id}`}
              role="tabpanel"
              key={currentPillar.id}
              className="state-blur-enter mt-7"
            >
              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#09090B]">
                {currentPillar.title}
              </h3>
              <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#09090B]/72">
                {currentPillar.description}
              </p>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onOpenBooking('avaliacao')}
                className="tactile-press hover-dark-btn hover-underline-cta flex min-h-[52px] w-full sm:w-auto items-center justify-between sm:justify-center gap-3 rounded-2xl bg-[#09090B] px-6 py-3 text-sm font-semibold text-[#FAFAFA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8D6E22]"
              >
                <span className="whitespace-nowrap">Reservar Horário pelo WhatsApp</span>
                <ArrowUpRight className="cta-arrow h-4 w-4 text-[#E2C265] shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Authentic Pre-Launch Band with generous Apple separation & zero location repetition */}
        <div className="mt-20 border-t border-black/[0.08] pt-14 sm:mt-24 sm:pt-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#8D6E22]">
                Pré-Inauguração
              </p>
              <h3 className="mt-2.5 text-balance text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#09090B]">
                {CLINIC_INFO.preLaunchHeadline}
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#09090B]/70">
                {CLINIC_INFO.preLaunchSummary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenBooking('avaliacao')}
              className="tactile-press hover-underline-cta inline-flex min-h-[44px] items-center gap-2 self-start lg:self-end text-sm font-semibold text-[#8D6E22] hover:text-[#09090B] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#09090B]"
            >
              <span className="whitespace-nowrap">Entrar na lista prioritária</span>
              <ArrowUpRight className="cta-arrow h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {PRE_LAUNCH_PILLARS.map((pillar) => (
              <div
                key={pillar.id}
                className="rounded-2xl border border-black/[0.08] bg-white p-6 sm:p-7"
              >
                <span className="text-xs font-semibold tracking-[0.16em] text-[#8D6E22] tabular-nums">
                  {pillar.index}
                </span>
                <h4 className="mt-2.5 text-base font-semibold text-[#09090B]">
                  {pillar.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#09090B]/68">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
