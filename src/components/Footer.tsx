import { ArrowUpRight } from 'lucide-react';
import { CLINIC_INFO, IMAGES } from '../data/clinicData';
import { buildWhatsAppBookingUrl } from '../utils/booking';

interface FooterProps {
  onOpenBooking: (treatmentId?: string) => void;
}

export function Footer({ onOpenBooking }: FooterProps) {
  const directWhatsAppUrl = buildWhatsAppBookingUrl();

  return (
    <footer className="border-t border-white/[0.08] bg-[#09090B] pb-24 pt-12 text-[#FAFAFA]/68 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          {/* Complete Signature: GH Monogram + Clinic Full Name + Responsible Doctor + Location */}
          <div className="flex items-start gap-4">
            <div className="h-14 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#E2C265]/25 bg-[#141416] p-1.5">
              <img
                src={IMAGES.logoMonogram}
                alt="Logo Clínica Dr. Guilherme Henriques"
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <p className="text-sm sm:text-base font-semibold tracking-[-0.01em] text-[#FAFAFA]">
                {CLINIC_INFO.shortName}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#E2C265]">
                {CLINIC_INFO.subtitle}
              </p>
              <p className="mt-2 text-xs text-[#FAFAFA]/65">
                Responsável:{' '}
                <span className="text-[#FAFAFA]/90">{CLINIC_INFO.doctorName}</span>{' '}
                (
                <a
                  href={CLINIC_INFO.doctorInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E2C265] transition-colors"
                >
                  {CLINIC_INFO.doctorInstagramHandle}
                </a>
                )
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#FAFAFA]/58">
                <span>{CLINIC_INFO.locationDisplay}</span>
                <span aria-hidden="true">·</span>
                <a
                  href={CLINIC_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-[#E2C265] hover:text-[#FAFAFA] transition-colors whitespace-nowrap"
                >
                  <span>Como Chegar</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Official Channels & Navigation */}
          <div className="flex flex-col gap-4 lg:items-end">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
              <a
                href="#tratamentos"
                className="hover:text-[#FAFAFA] transition-colors whitespace-nowrap"
              >
                Especialidades
              </a>
              <a
                href="#precisao"
                className="hover:text-[#FAFAFA] transition-colors whitespace-nowrap"
              >
                Método
              </a>
              <a
                href="#clinica"
                className="hover:text-[#FAFAFA] transition-colors whitespace-nowrap"
              >
                Clínica
              </a>
              <button
                type="button"
                onClick={() => onOpenBooking('avaliacao')}
                className="font-semibold text-[#E2C265] hover:text-[#FAFAFA] transition-colors whitespace-nowrap cursor-pointer"
              >
                Agendar Consulta
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#FAFAFA]/60">
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E2C265] transition-colors tabular-nums whitespace-nowrap"
              >
                WhatsApp: {CLINIC_INFO.whatsappFormatted}
              </a>
              <a
                href={CLINIC_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E2C265] transition-colors whitespace-nowrap"
              >
                Instagram: {CLINIC_INFO.instagramHandle}
              </a>
              <a
                href={CLINIC_INFO.bioLinksUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E2C265] transition-colors whitespace-nowrap"
              >
                Links: {CLINIC_INFO.bioLinksLabel}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/[0.08] pt-6 text-xs text-[#FAFAFA]/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {CLINIC_INFO.fullName}. Todos os direitos reservados.
          </p>
          <p>Pré-inauguração · {CLINIC_INFO.locationDisplay}</p>
        </div>
      </div>
    </footer>
  );
}
