import { ArrowUpRight } from 'lucide-react';
import { CLINIC_INFO, IMAGES } from '../data/clinicData';

interface NavbarProps {
  onOpenBooking: (treatmentId?: string) => void;
  tone: 'light' | 'dark';
}

export function Navbar({ onOpenBooking, tone }: NavbarProps) {
  const isLight = tone === 'light';

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        isLight ? 'apple-glass-light text-[#09090B]' : 'apple-glass-dark text-[#FAFAFA]'
      }`}
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="mx-auto flex h-14 md:h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: GH golden monogram only (per brand lockup preference) */}
        <a
          href="#topo"
          aria-label={`${CLINIC_INFO.shortName} — Voltar ao topo`}
          className={`tactile-press inline-flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#141416] p-1 transition-shadow duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 ${
            isLight
              ? 'ring-1 ring-black/10 shadow-sm focus-visible:outline-[#8D6E22]'
              : 'ring-1 ring-[#E2C265]/25 focus-visible:outline-[#E2C265]'
          }`}
        >
          <img
            src={IMAGES.logoMonogram}
            alt="Monograma GH"
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain"
          />
        </a>

        {/* Zone 2: Concise single-line nav links (desktop) */}
        <nav
          aria-label="Navegação principal"
          className={`hidden md:flex items-center gap-7 text-sm font-medium transition-colors duration-200 ${
            isLight ? 'text-[#09090B]/68' : 'text-[#FAFAFA]/72'
          }`}
        >
          <a
            href="#tratamentos"
            className={`transition-colors duration-150 whitespace-nowrap shrink-0 ${
              isLight ? 'hover:text-[#09090B]' : 'hover:text-[#FAFAFA]'
            }`}
          >
            Especialidades
          </a>
          <a
            href="#precisao"
            className={`transition-colors duration-150 whitespace-nowrap shrink-0 ${
              isLight ? 'hover:text-[#09090B]' : 'hover:text-[#FAFAFA]'
            }`}
          >
            Método
          </a>
          <a
            href="#clinica"
            className={`transition-colors duration-150 whitespace-nowrap shrink-0 ${
              isLight ? 'hover:text-[#09090B]' : 'hover:text-[#FAFAFA]'
            }`}
          >
            Clínica
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onOpenBooking('avaliacao')}
            className={`tactile-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isLight
                ? 'hover-dark-btn bg-[#09090B] text-[#FAFAFA] focus-visible:outline-[#8D6E22]'
                : 'hover-gold-btn bg-[#E2C265] text-[#09090B] focus-visible:outline-[#FAFAFA]'
            }`}
          >
            <span>Agendar</span>
            <ArrowUpRight
              className={`h-3.5 w-3.5 shrink-0 ${isLight ? 'text-[#E2C265]' : 'text-[#09090B]'}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
