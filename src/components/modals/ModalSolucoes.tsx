import { useCallback, useEffect, useRef, useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useModalSolucoes } from '../../hooks/useModalSolucoes';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { DiagnosticoFormFlow } from './DiagnosticoFormFlow';

export default function ModalSolucoes() {
  const { isOpen, closeModal } = useModalSolucoes();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [flowKey, setFlowKey] = useState(0);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    closeModal();
  }, [closeModal, isSubmitting]);

  const handleExitComplete = useCallback(() => {
    setFlowKey((k) => k + 1);
  }, []);

  const handlePhaseChange = useCallback(() => {
    scrollAreaRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useLockBodyScroll(isOpen);

  // Close modal with Escape when no listbox is intercepting it
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        closeModal();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeModal, isSubmitting]);

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2.5 sm:p-6 md:p-8">
          {/* Dark blurred backdrop keeping the site visible behind */}
          <m.div
            key="diagnostico-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
            className={`absolute inset-0 bg-[#070b11]/65 backdrop-blur-md ${
              isSubmitting ? 'cursor-wait' : 'cursor-pointer'
            }`}
          />

          {/* Wide Floating Modal Card */}
          <m.div
            key="typeform-diagnostico-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="diagnostico-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 18 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="relative z-10 w-full max-w-[1040px] rounded-[20px] sm:rounded-2xl border border-white/80 bg-[#FCFCFD] text-[#07111F] shadow-[0_32px_90px_rgba(7,11,17,0.5)] flex flex-col overflow-hidden max-h-[calc(100dvh-1.25rem)] sm:max-h-[calc(100dvh-3rem)]"
          >
            {/* Subtle ambient highlights inside modal */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-primary-500/[0.045] blur-[100px]" />
              <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-dark-950/[0.03] blur-[100px]" />
            </div>

            {/* Close button pinned to top-right corner */}
            <div className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-30 flex items-center gap-2">
              <span className="hidden md:inline text-[11px] font-medium tracking-wider uppercase text-slate-400 select-none">
                ESC
              </span>
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                aria-label="Fechar formulário de diagnóstico"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-500 hover:text-slate-900 hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <X size={16} strokeWidth={2} />
              </button>
            </div>

            {/* Scrollable wide stage */}
            <div
              ref={scrollAreaRef}
              className="relative z-10 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-10 sm:py-9 md:px-12 md:py-10 [&::-webkit-scrollbar]:hidden"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              <DiagnosticoFormFlow
                key={flowKey}
                theme="light"
                active={isOpen}
                onClose={handleClose}
                onSubmittingChange={setIsSubmitting}
                onPhaseChange={handlePhaseChange}
              />
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
