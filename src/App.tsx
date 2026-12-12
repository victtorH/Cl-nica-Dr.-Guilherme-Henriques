import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BookingSheet } from './components/BookingSheet';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MobileStickyCta } from './components/MobileStickyCta';
import { Navbar } from './components/Navbar';
import { PrecisionSection } from './components/PrecisionSection';
import { SuiteShowcaseSection } from './components/SuiteShowcaseSection';
import { TreatmentsCarousel } from './components/TreatmentsCarousel';

export default function App() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedTreatmentId, setSelectedTreatmentId] = useState('avaliacao');
  const [navbarTone, setNavbarTone] = useState<'light' | 'dark'>('light');
  const reduceMotion = useReducedMotion();

  const handleOpenBooking = useCallback((treatmentId: string = 'avaliacao') => {
    setSelectedTreatmentId(treatmentId);
    setBookingOpen(true);
  }, []);

  const handleCloseBooking = useCallback(() => {
    setBookingOpen(false);
  }, []);

  useEffect(() => {
    const updateTone = () => {
      const heroEl = document.getElementById('topo');
      const precisionEl = document.getElementById('precisao');
      const probeY = 64;

      const isInside = (el: HTMLElement | null) => {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.top <= probeY && rect.bottom > probeY;
      };

      if (isInside(heroEl) || isInside(precisionEl)) {
        setNavbarTone('light');
      } else {
        setNavbarTone('dark');
      }
    };

    updateTone();
    window.addEventListener('scroll', updateTone, { passive: true });
    window.addEventListener('resize', updateTone, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateTone);
      window.removeEventListener('resize', updateTone);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar onOpenBooking={handleOpenBooking} tone={navbarTone} />

      <motion.div
        animate={
          bookingOpen && !reduceMotion
            ? { scale: 0.97, borderRadius: '20px' }
            : { scale: 1, borderRadius: '0px' }
        }
        transition={{ type: 'spring', bounce: 0, duration: 0.38 }}
        style={{ transformOrigin: 'center top' }}
        className="overflow-x-clip will-change-transform"
      >
        <main>
          <HeroSection onOpenBooking={handleOpenBooking} />
          <TreatmentsCarousel onOpenBooking={handleOpenBooking} />
          <PrecisionSection onOpenBooking={handleOpenBooking} />
          <SuiteShowcaseSection onOpenBooking={handleOpenBooking} />
        </main>

        <Footer onOpenBooking={handleOpenBooking} />
      </motion.div>

      <MobileStickyCta onOpenBooking={handleOpenBooking} hidden={bookingOpen} />

      <BookingSheet
        open={bookingOpen}
        initialTreatmentId={selectedTreatmentId}
        onClose={handleCloseBooking}
      />
    </div>
  );
}
