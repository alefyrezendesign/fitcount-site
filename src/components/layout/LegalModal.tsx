import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, X } from 'lucide-react';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll';
import { legalSections, type LegalDocument } from '../../content/legal';

export default function LegalModal({ kind, onClose }: { kind: LegalDocument; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  useLockBodyScroll(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!openerRef.current && document.activeElement instanceof HTMLElement) openerRef.current = document.activeElement;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const handleClose = () => {
    onClose();
    requestAnimationFrame(() => openerRef.current?.focus({ preventScroll: true }));
  };

  const title = kind === 'privacy' ? 'Política de Privacidade' : 'Termos de Uso';

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby="legal-dialog-title"
      onClose={handleClose}
      className="fixed inset-0 m-auto w-[calc(100%-1.5rem)] max-w-5xl max-h-[90dvh] overflow-hidden rounded-2xl border border-white/15 bg-[#0b1018] p-0 text-slate-300 shadow-2xl backdrop:bg-[#070b11]/85 md:rounded-3xl"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <div className="flex shrink-0 items-center gap-3 border-b border-white/10 px-4 py-4 sm:px-6 md:px-10">
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Voltar ao site" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500">
            <ArrowLeft size={20} />
          </button>
          <h2 id="legal-dialog-title" className="min-w-0 flex-1 text-lg font-bold text-white sm:text-xl md:text-2xl">{title}</h2>
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Fechar" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500">
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-6 sm:px-8 md:px-12 md:py-10">
          <p className="mb-9 text-sm text-slate-400">Última atualização: 4 de dezembro de 2026</p>
          <div className="space-y-8 text-sm leading-relaxed sm:text-base">
            {legalSections[kind].map((section) => (
              <section key={section.title}>
                <h3 className="mb-3 text-lg font-semibold text-white md:text-xl">{section.title}</h3>
                <div className="space-y-4">
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
