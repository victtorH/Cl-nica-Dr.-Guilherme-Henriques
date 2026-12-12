import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface MobileStickyCtaProps {
  onOpenBooking: (treatmentId?: string) => void;
  hidden: boolean;
}

/**
 * Compact thumb-zone CTA bar on mobile only, appearing after scrolling past the hero CTA.
 * Combined with the 56px header, total sticky chrome stays ~118px (< 15% of 844px mobile viewport).
 */
export function MobileStickyCta({ onOpenBooking, hidden }: MobileStickyCtaProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const show = visible && !hidden;

  return (
    <div
      aria-hidden={!show}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.1] bg-[#09090B]/92 px-4 pt-2.5 backdrop-blur-md md:hidden"
      style={{
        paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom, 0px))',
        transform: show ? 'translateY(0)' : 'translateY(105%)',
        opacity: show ? 1 : 0,
        pointerEvents: show ? 'auto' : 'none',
        transition:
          'transform 260ms var(--ease-drawer), opacity 200ms var(--ease-out)',
      }}
    >
      <button
        type="button"
        tabIndex={show ? 0 : -1}
        onClick={() => onOpenBooking('avaliacao')}
        className="tactile-press hover-gold-btn flex min-h-[46px] w-full items-center justify-between rounded-xl bg-[#E2C265] px-5 py-2.5 text-sm font-semibold text-[#09090B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAFAFA]"
      >
        <span className="whitespace-nowrap">Agendar pelo WhatsApp</span>
        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
}
