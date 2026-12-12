import { useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { CLINIC_INFO, SUITE_VIEWS } from '../data/clinicData';
import { ResilientImage } from './ResilientImage';

interface SuiteShowcaseSectionProps {
  onOpenBooking: (treatmentId?: string) => void;
}

export function SuiteShowcaseSection({ onOpenBooking }: SuiteShowcaseSectionProps) {
  const [selectedId, setSelectedId] = useState(SUITE_VIEWS[0].id);
  const current = SUITE_VIEWS.find((v) => v.id === selectedId) ?? SUITE_VIEWS[0];

  return (
    <section
      id="clinica"
      className="relative overflow-hidden bg-[#09090B] py-20 sm:py-28 lg:py-36"
    >
      {/* Full-bleed Architectural Suite Background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <ResilientImage
          key={current.id}
          src={current.image}
          alt={current.imageAlt}
          className="state-blur-enter h-full w-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090B]/82 via-[#09090B]/48 to-[#09090B]/95" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[540px] sm:min-h-[620px] max-w-7xl flex-col justify-between px-4 sm:px-6 lg:px-8">
        {/* Top Bar inside Showcase */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.12] pb-5">
          <span className="text-xs font-medium tracking-[0.2em] uppercase text-[#E2C265]">
            {CLINIC_INFO.shortName} · {current.label}
          </span>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#FAFAFA]/78">
            <span>{CLINIC_INFO.locationDisplay}</span>
            <span aria-hidden="true" className="text-[#FAFAFA]/35">
              ·
            </span>
            <a
              href={CLINIC_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#E2C265] hover:text-[#FAFAFA] transition-colors whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Como Chegar</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Center Editorial Statement */}
        <div className="my-auto py-12">
          <h2 className="max-w-3xl text-balance text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.04] text-[#FAFAFA]">
            Transformando <span className="text-[#E2C265]">sorrisos</span>, elevando a autoestima.
          </h2>
          <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-[#FAFAFA]/82">
            {current.caption}
          </p>
        </div>

        {/* Bottom Decision & Environment Thumbnail Switcher */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="w-full md:w-auto">
            <button
              type="button"
              onClick={() => onOpenBooking('avaliacao')}
              className="tactile-press hover-gold-btn hover-underline-cta flex min-h-[54px] w-full md:w-auto items-center justify-between md:justify-center gap-4 rounded-xl bg-[#E2C265] px-7 py-3.5 text-base font-semibold text-[#09090B] shadow-lg shadow-black/40 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAFAFA]"
            >
              <span className="whitespace-nowrap">Agendar pelo WhatsApp</span>
              <ArrowUpRight className="cta-arrow h-5 w-5 shrink-0" aria-hidden="true" />
            </button>
            <p className="mt-2.5 text-xs text-[#FAFAFA]/65 text-center md:text-left">
              Em breve, data de inauguração · Todas as especialidades odontológicas
            </p>
          </div>

          <div
            role="group"
            aria-label="Explorar ambientes da clínica"
            className="grid grid-cols-3 gap-2.5 sm:gap-3"
          >
            {SUITE_VIEWS.map((view) => {
              const isSelected = view.id === current.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setSelectedId(view.id)}
                  aria-pressed={isSelected}
                  className={`tactile-press group relative overflow-hidden rounded-xl border text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C265] ${
                    isSelected
                      ? 'border-[#E2C265] ring-1 ring-[#E2C265]/40'
                      : 'border-white/[0.15] opacity-75'
                  }`}
                >
                  <div className="aspect-[16/10] w-full sm:w-36 overflow-hidden bg-[#18181D]">
                    <ResilientImage
                      src={view.image}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="bg-[#09090B]/90 px-2.5 py-2">
                    <span
                      className={`block truncate text-[11px] font-medium ${
                        isSelected ? 'text-[#E2C265]' : 'text-[#FAFAFA]/80'
                      }`}
                    >
                      {view.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
