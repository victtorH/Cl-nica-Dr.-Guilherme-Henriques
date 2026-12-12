import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { TREATMENTS } from '../data/clinicData';
import { ResilientImage } from './ResilientImage';

interface TreatmentsCarouselProps {
  onOpenBooking: (treatmentId: string) => void;
}

export function TreatmentsCarousel({ onOpenBooking }: TreatmentsCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToIndex = (nextIndex: number) => {
    const clamped = Math.max(0, Math.min(TREATMENTS.length - 1, nextIndex));
    setActiveIndex(clamped);
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[clamped] as HTMLElement | undefined;
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.children[0] as HTMLElement | undefined;
    if (!firstCard) return;
    const cardSpan = firstCard.offsetWidth + 20;
    if (cardSpan <= 0) return;
    const idx = Math.round(track.scrollLeft / cardSpan);
    setActiveIndex(Math.max(0, Math.min(TREATMENTS.length - 1, idx)));
  };

  return (
    <section
      id="tratamentos"
      className="bg-[#09090B] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#E2C265]">
              Especialidades
            </p>
            <h2 className="mt-2 text-balance text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.06] text-[#FAFAFA]">
              Estética e reabilitação.
            </h2>
            <p className="mt-2 text-sm text-[#FAFAFA]/65">
              Todas as especialidades odontológicas com máxima excelência, conforto e inovação.
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 lg:hidden">
            <span className="text-xs text-[#FAFAFA]/60 tabular-nums">
              Deslize · 0{activeIndex + 1}/0{TREATMENTS.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Tratamento anterior"
                className="tactile-press hover-ghost-btn inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.14] text-[#FAFAFA] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C265]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToIndex(activeIndex + 1)}
                disabled={activeIndex === TREATMENTS.length - 1}
                aria-label="Próximo tratamento"
                className="tactile-press hover-ghost-btn inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.14] text-[#FAFAFA] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2C265]"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile horizontal snap carousel -> 3-column desktop grid */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="snap-carousel mt-8 flex gap-5 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0"
          style={{ touchAction: 'pan-x pan-y' }}
        >
          {TREATMENTS.map((item) => (
            <article
              key={item.id}
              className="hover-card-zoom group relative flex w-[84vw] max-w-[360px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-white/[0.1] bg-[#121216] lg:w-auto lg:max-w-none"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#09090B]">
                <ResilientImage
                  src={item.image}
                  alt={item.imageAlt}
                  className="card-media h-full w-full object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09090B]/70 via-transparent to-[#121216]"
                  aria-hidden="true"
                />

                <div className="absolute inset-x-5 top-4 flex items-center justify-between">
                  <span className="text-xs font-medium tracking-[0.16em] text-[#FAFAFA]/75 tabular-nums">
                    {item.index}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-[#E2C265]">
                    {item.metricValue} · {item.metricLabel}
                  </span>
                </div>

                <h3 className="absolute inset-x-5 bottom-4 text-2xl font-semibold tracking-tight text-[#FAFAFA]">
                  {item.name}
                </h3>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <p className="text-sm leading-relaxed text-[#FAFAFA]/72">
                  {item.tagline}
                </p>

                <div className="mt-5 pt-4 border-t border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => onOpenBooking(item.id)}
                    className="tactile-press hover-underline-cta flex min-h-[44px] w-full items-center justify-between text-sm font-semibold text-[#E2C265] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E2C265]"
                  >
                    <span className="whitespace-nowrap">{item.ctaLabel}</span>
                    <ArrowUpRight className="cta-arrow h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
