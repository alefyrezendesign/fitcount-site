import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { legalSections, type LegalDocument } from '../content/legal';

export default function LegalPage({ document: documentKind }: { document: LegalDocument }) {
  const title = documentKind === 'privacy' ? 'Política de Privacidade' : 'Termos de Uso';
  const description = documentKind === 'privacy'
    ? 'Saiba como a Fitcount trata os dados pessoais recebidos pelo site e como exercer seus direitos.'
    : 'Conheça as condições de uso do site da Fitcount e dos seus canais de contato.';

  useEffect(() => {
    const previousTitle = window.document.title;
    window.document.title = `${title} | Fitcount`;
    const url = `${window.location.origin}/${documentKind === 'privacy' ? 'politica-de-privacidade' : 'termos-de-uso'}`;
    const updates = [
      ['meta[name="description"]', 'content', description],
      ['link[rel="canonical"]', 'href', url],
      ['meta[property="og:url"]', 'content', url],
      ['meta[property="og:title"]', 'content', `${title} | Fitcount`],
      ['meta[property="og:description"]', 'content', description],
      ['meta[name="twitter:url"]', 'content', url],
      ['meta[name="twitter:title"]', 'content', `${title} | Fitcount`],
      ['meta[name="twitter:description"]', 'content', description],
    ] as const;
    const previous = updates.map(([selector, attribute, value]) => {
      const element = window.document.querySelector(selector);
      const original = element?.getAttribute(attribute);
      element?.setAttribute(attribute, value);
      return { element, attribute, original };
    });
    return () => {
      window.document.title = previousTitle;
      previous.forEach(({ element, attribute, original }) => {
        if (original == null) element?.removeAttribute(attribute);
        else element?.setAttribute(attribute, original);
      });
    };
  }, [title, description, documentKind]);

  return (
    <div className="min-h-screen bg-[#070b11] px-5 pb-24 pt-32 text-slate-300 md:px-10 md:pt-40">
      <article className="mx-auto max-w-4xl">
        <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white">
          <ArrowLeft size={16} /> Voltar ao início
        </Link>
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.15em] text-primary-400">Fitcount · Informações legais</p>
        <h1 className="mb-4 text-4xl font-bold text-white md:text-5xl">{title}</h1>
        <p className="mb-12 text-sm text-slate-400">Última atualização: 4 de dezembro de 2026</p>
        <div className="space-y-9 border-t border-white/10 pt-10 text-base leading-relaxed">
            {legalSections[documentKind].map((section) => (
              <section key={section.title}>
                <h2 className="mb-3 text-xl font-semibold text-white md:text-2xl">{section.title}</h2>
                <div className="space-y-4">
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </section>
            ))}
        </div>
      </article>
    </div>
  );
}
