import { useRef, useState } from 'react';
import { m, AnimatePresence, useInView, useReducedMotion } from 'framer-motion';
import { useModalRxSolucoes } from '../../hooks/useModalRxSolucoes';

const accordionData = [
  {
    title: 'Audittar',
    description: 'Inteligência estratégica baseada em dados reais do seu negócio fitness. Avaliamos cenários, identificamos oportunidades e entregamos diagnósticos precisos para decisões mais seguras.',
    tags: ['Diagnóstico Estratégico', 'Análise de Dados', 'Inteligência de Mercado', 'Relatórios Personalizados'],
  },
  {
    title: 'Partner Program',
    description: 'Rede curada de parceiros especializados em tecnologia, marketing, jurídico e gestão. Conectamos sua empresa aos melhores fornecedores com curadoria e acompanhamento.',
    tags: ['Curadoria de Parceiros', 'Tecnologia', 'Marketing Digital', 'Gestão e Jurídico'],
  },
  {
    title: 'Operação e Soluções',
    description: 'Acompanhamento completo da operação comercial, do planejamento à execução. Garantimos que as estratégias saiam do papel e gerem resultados mensuráveis.',
    tags: ['Operação Comercial', 'Planejamento Estratégico', 'Acompanhamento de Resultados', 'Crescimento Escalável'],
  },
];

const EcossistemaRx = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { openModal } = useModalRxSolucoes();
  const [isRxActive, setIsRxActive] = useState(false);
  const orbitRef = useRef<HTMLDivElement>(null);
  const orbitVisible = useInView(orbitRef);
  const reducedMotion = useReducedMotion();
  const spin = orbitVisible && !reducedMotion;

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="rx-solucoes" className="flex flex-col bg-[#070b11] relative overflow-hidden w-full z-20">
      {/* Background Image */}
      <div
        className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat z-0 pointer-events-none"
        style={{ backgroundImage: "url('/background/bg-rx-gradient.jpg')" }}
      />

      {/* SECTION 1: HERO */}
      <div className="flex flex-col justify-center pt-24 lg:pt-[10rem] pb-0 relative z-10">
        <div className="container mx-auto px-5 md:px-10 xl:px-16 flex flex-col gap-8 lg:gap-24">

          {/* Top Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* Left — Large Title */}
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left lg:pr-10">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-0 text-white max-w-full">
                Muito além <br />
                da contabilidade <br />
                <span className="font-light italic text-slate-300">
                  um ecossistema <br />
                  de soluções.
                </span>
              </h2>

              <button
                onClick={() => openModal()}
                className="group relative w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 font-semibold text-white text-[15px] transition-all duration-300 bg-[#826bff] border border-[#b1a6ec] rounded-full hover:bg-[#9480ff] hover:shadow-[0_0_30px_rgba(130,107,255,0.45)] overflow-hidden cursor-pointer mt-8 lg:mt-10"
              >
                <span className="relative z-10 flex items-center gap-2 text-white">
                  Explorar Soluções
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-right w-5 h-5 text-white/80 group-hover:text-white group-hover:translate-x-1.5 transition-all duration-300" aria-hidden="true">
                    <path d="M5 12h14"></path>
                    <path d="m12 5 7 7-7 7"></path>
                  </svg>
                </span>
              </button>
            </div>

            {/* Right — Visual abstract */}
            <m.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="relative flex items-center justify-center w-full h-[300px] md:h-[450px] lg:h-[500px] group cursor-pointer"
              data-active={isRxActive}
              ref={orbitRef}
              onClick={() => setIsRxActive(!isRxActive)}
            >
              {/* The entire Hub Wrapper for scaling on hover */}
              <div className="relative w-full max-w-[300px] md:max-w-[400px] lg:max-w-[450px] aspect-square flex items-center justify-center transition-transform duration-700 ease-out lg:group-hover:scale-105 group-data-[active=true]:scale-105">

                {/* Outer Rings */}
                <div className="absolute inset-[0%] rounded-full border border-[#5f48e0] transition-colors duration-700 lg:group-hover:border-[#b1a6ec]/30 group-data-[active=true]:border-[#b1a6ec]/30 lg:group-hover:bg-[#826bff]/[0.01] group-data-[active=true]:bg-[#826bff]/[0.01] lg:group-hover:shadow-[0_0_60px_rgba(130,107,255,0.14)] group-data-[active=true]:shadow-[0_0_60px_rgba(130,107,255,0.14)]" />
                <div className="absolute inset-[8%] rounded-full border border-[#5f48e0] transition-colors duration-700 lg:group-hover:border-[#b1a6ec]/50 group-data-[active=true]:border-[#b1a6ec]/50 lg:group-hover:bg-[#826bff]/[0.03] group-data-[active=true]:bg-[#826bff]/[0.03]" />
                <div className="absolute inset-[16%] rounded-full border border-[#5f48e0] transition-colors duration-700 lg:group-hover:border-[#b1a6ec]/70 group-data-[active=true]:border-[#b1a6ec]/70 lg:group-hover:bg-[#826bff]/5 group-data-[active=true]:bg-[#826bff]/5" />
                <div className="absolute inset-[24%] rounded-full border border-[#5f48e0] transition-colors duration-700 lg:group-hover:border-[#b1a6ec]/90 group-data-[active=true]:border-[#b1a6ec]/90 lg:group-hover:bg-[#826bff]/10 group-data-[active=true]:bg-[#826bff]/10" />

                {/* Orbiting dot 1 (Ring 1) */}
                <m.div
                  animate={spin ? { rotate: [0, 360] } : { rotate: 0 }}
                  transition={{ duration: 200, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-[0%] pointer-events-none"
                >
                  <div className="absolute inset-0 rounded-full border-2 border-[#826bff] opacity-60 lg:group-hover:opacity-100 group-data-[active=true]:opacity-100 lg:group-hover:border-[#b1a6ec] group-data-[active=true]:border-[#b1a6ec] transition-all duration-500 [mask-image:conic-gradient(from_180deg,transparent_0deg,black_90deg,transparent_90deg)] [-webkit-mask-image:conic-gradient(from_180deg,transparent_0deg,black_90deg,transparent_90deg)]" />
                  <div className="absolute top-1/2 left-0 w-3 h-3 bg-[#5f48e0] rounded-full -translate-x-1/2 -translate-y-1/2 shadow-[0_0_12px_rgba(130,107,255,0.85)] lg:group-hover:bg-white group-data-[active=true]:bg-white lg:group-hover:w-4 group-data-[active=true]:w-4 lg:group-hover:h-4 group-data-[active=true]:h-4 lg:group-hover:shadow-[0_0_30px_#ffffff] group-data-[active=true]:shadow-[0_0_30px_#ffffff] transition-all duration-500" />
                </m.div>

                {/* Orbiting dot 2 (Ring 2) */}
                <m.div
                  animate={spin ? { rotate: [0, -360] } : { rotate: 0 }}
                  transition={{ duration: 140, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-[8%] pointer-events-none"
                >
                  <div className="absolute inset-0 rounded-full border-2 border-[#826bff] opacity-60 lg:group-hover:opacity-100 group-data-[active=true]:opacity-100 lg:group-hover:border-[#b1a6ec] group-data-[active=true]:border-[#b1a6ec] transition-all duration-500 [mask-image:conic-gradient(from_0deg,black_0deg,transparent_90deg,transparent_360deg)] [-webkit-mask-image:conic-gradient(from_0deg,black_0deg,transparent_90deg,transparent_360deg)]" />
                  <div className="absolute top-0 left-1/2 w-3 h-3 bg-[#5f48e0] rounded-full -translate-x-1/2 -translate-y-1/2 shadow-[0_0_12px_rgba(130,107,255,0.85)] lg:group-hover:bg-white group-data-[active=true]:bg-white lg:group-hover:w-4 group-data-[active=true]:w-4 lg:group-hover:h-4 group-data-[active=true]:h-4 lg:group-hover:shadow-[0_0_30px_#ffffff] group-data-[active=true]:shadow-[0_0_30px_#ffffff] transition-all duration-500" />
                </m.div>

                {/* Orbiting dot 3 (Ring 3) */}
                <m.div
                  animate={spin ? { rotate: [0, 360] } : { rotate: 0 }}
                  transition={{ duration: 108, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-[16%] pointer-events-none"
                >
                  <div className="absolute inset-0 rounded-full border-2 border-[#826bff] opacity-60 lg:group-hover:opacity-100 group-data-[active=true]:opacity-100 lg:group-hover:border-[#b1a6ec] group-data-[active=true]:border-[#b1a6ec] transition-all duration-500 [mask-image:conic-gradient(from_90deg,transparent_0deg,black_90deg,transparent_90deg)] [-webkit-mask-image:conic-gradient(from_90deg,transparent_0deg,black_90deg,transparent_90deg)]" />
                  <div className="absolute bottom-0 right-1/2 w-2.5 h-2.5 bg-[#5f48e0] rounded-full translate-x-1/2 translate-y-1/2 shadow-[0_0_10px_rgba(130,107,255,0.85)] lg:group-hover:bg-white group-data-[active=true]:bg-white lg:group-hover:w-3.5 group-data-[active=true]:w-3.5 lg:group-hover:h-3.5 group-data-[active=true]:h-3.5 lg:group-hover:shadow-[0_0_25px_#ffffff] group-data-[active=true]:shadow-[0_0_25px_#ffffff] transition-all duration-500" />
                </m.div>

                {/* Orbiting dot 4 (Ring 4) */}
                <m.div
                  animate={spin ? { rotate: [0, -360] } : { rotate: 0 }}
                  transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-[24%] pointer-events-none"
                >
                  <div className="absolute inset-0 rounded-full border-2 border-[#826bff] opacity-60 lg:group-hover:opacity-100 group-data-[active=true]:opacity-100 lg:group-hover:border-[#b1a6ec] group-data-[active=true]:border-[#b1a6ec] transition-all duration-500 [mask-image:conic-gradient(from_90deg,black_0deg,transparent_90deg,transparent_360deg)] [-webkit-mask-image:conic-gradient(from_90deg,black_0deg,transparent_90deg,transparent_360deg)]" />
                  <div className="absolute top-1/2 right-0 w-2.5 h-2.5 bg-[#5f48e0] rounded-full translate-x-1/2 -translate-y-1/2 shadow-[0_0_10px_rgba(130,107,255,0.85)] lg:group-hover:bg-white group-data-[active=true]:bg-white lg:group-hover:w-3.5 group-data-[active=true]:w-3.5 lg:group-hover:h-3.5 group-data-[active=true]:h-3.5 lg:group-hover:shadow-[0_0_25px_#ffffff] group-data-[active=true]:shadow-[0_0_25px_#ffffff] transition-all duration-500" />
                </m.div>

                {/* Center Hub */}
                <div className="absolute inset-[32%] rounded-full bg-gradient-to-br from-dark-900 to-black flex items-center justify-center shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-[#826bff]/50 transition-all duration-700 lg:group-hover:border-[#826bff] group-data-[active=true]:border-[#826bff] lg:group-hover:shadow-[0_0_80px_rgba(130,107,255,0.6),inset_0_0_40px_rgba(130,107,255,0.3)] group-data-[active=true]:shadow-[0_0_80px_rgba(130,107,255,0.6),inset_0_0_40px_rgba(130,107,255,0.3)] z-20 overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(130,107,255,0.8)_0%,transparent_75%)] opacity-20 lg:group-hover:opacity-100 group-data-[active=true]:opacity-100 transition-opacity duration-700 pointer-events-none" />
                  <img
                    src="/logo/clubbe-logo.webp"
                    alt="CLUBBE"
                    className="w-[72%] h-auto object-contain relative z-10 transition-all duration-700 lg:group-hover:drop-shadow-[0_0_20px_rgba(130,107,255,1)] group-data-[active=true]:drop-shadow-[0_0_20px_rgba(130,107,255,1)] lg:group-hover:scale-110 group-data-[active=true]:scale-110"
                  />
                </div>

              </div>
            </m.div>

          </div>

          {/* Bottom Section - Logo + Description */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 lg:gap-16 py-8 md:py-12 border-t-[3px] md:border-b-[3px] border-white/10 lg:mt-0 items-center">
            <div className="flex items-center gap-4 md:gap-8 min-w-0">
              <img src="/logo/logo-clubbe-branca.webp" alt="CLUBBE" className="h-8 sm:h-9 md:h-11 object-contain shrink" loading="lazy" decoding="async" />
            </div>
            <p className="text-[15px] md:text-xl text-slate-300/90 leading-relaxed font-light">
              O <strong className="text-white font-medium">CLUBBE</strong> é um hub contábil que integra um ecossistema de serviços, diagnóstico, operação e parceiros estratégicos. Conectamos sua academia às melhores soluções de maneira aderentes ao seu momento de crescimento.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 2: CARDS GRID */}
      <div className="w-full relative z-10 py-16 lg:py-24">
        <div className="container mx-auto px-5 md:px-10 xl:px-16">
          <div className="grid grid-cols-1 md:grid-cols-3 border-t-[3px] md:border-y-[3px] border-white/10 md:divide-x-[3px] md:divide-y-0 divide-y-[3px] divide-white/10 border-x-0 md:border-x-[3px]">

            {/* Card 1 */}
            <div className="group relative p-6 md:p-10 lg:p-14 flex flex-col items-start bg-transparent hover:bg-white/[0.02] transition-colors duration-500 cursor-pointer">
              <div className="flex flex-row md:flex-col items-center md:items-start gap-4 md:gap-0 mb-5 md:mb-0 w-full">
                <div className="w-10 h-10 md:w-12 md:h-12 md:mb-10 lg:mb-12 rounded-lg bg-[#241b54]/40 border border-[#826bff]/30 flex shrink-0 items-center justify-center group-hover:border-[#b1a6ec] group-hover:shadow-[0_0_20px_rgba(130,107,255,0.35)] transition-all duration-500">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 md:w-[22px] md:h-[22px] text-[#b1a6ec] drop-shadow-[0_0_8px_rgba(130,107,255,0.8)]">
                    <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
                    <path d="m6.08 9.5-3.5 1.6a1 1 0 0 0 0 1.81l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 0-1.83l-3.5-1.59" />
                    <path d="m6.08 14.5-3.5 1.6a1 1 0 0 0 0 1.81l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 0-1.83l-3.5-1.59" />
                  </svg>
                </div>
                <h3 className="text-xl md:text-2xl font-semibold text-white md:mb-4 tracking-tight leading-tight whitespace-nowrap md:whitespace-normal">Visão Sistêmica</h3>
              </div>
              <p className="text-[14.5px] md:text-base text-slate-400 font-light leading-relaxed">
                Compreendemos o seu negócio de ponta a ponta, integrando diferentes áreas para criar estratégias que funcionam na prática.
              </p>
            </div>

            {/* Card 2 */}
            <div className="group relative p-6 md:p-10 lg:p-14 flex flex-col items-start bg-transparent hover:bg-white/[0.02] transition-colors duration-500 cursor-pointer">
              <div className="flex flex-row md:flex-col items-center md:items-start gap-4 md:gap-0 mb-5 md:mb-0 w-full">
                <div className="w-10 h-10 md:w-12 md:h-12 md:mb-10 lg:mb-12 rounded-lg bg-[#241b54]/40 border border-[#826bff]/30 flex shrink-0 items-center justify-center group-hover:border-[#b1a6ec] group-hover:shadow-[0_0_20px_rgba(130,107,255,0.35)] transition-all duration-500">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 md:w-[22px] md:h-[22px] text-[#b1a6ec] drop-shadow-[0_0_8px_rgba(130,107,255,0.8)]">
                    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                    <polyline points="16 7 22 7 22 13" />
                  </svg>
                </div>
                <h3 className="text-xl md:text-2xl font-semibold text-white md:mb-4 tracking-tight leading-tight whitespace-nowrap md:whitespace-normal">Crescimento Escalável</h3>
              </div>
              <p className="text-[14.5px] md:text-base text-slate-400 font-light leading-relaxed">
                Focamos em resultados duradouros, construindo bases sólidas para que sua empresa escale de forma segura e contínua.
              </p>
            </div>

            {/* Card 3 */}
            <div className="group relative p-6 md:p-10 lg:p-14 flex flex-col items-start bg-transparent hover:bg-white/[0.02] transition-colors duration-500 cursor-pointer">
              <div className="flex flex-row md:flex-col items-center md:items-start gap-4 md:gap-0 mb-5 md:mb-0 w-full">
                <div className="w-10 h-10 md:w-12 md:h-12 md:mb-10 lg:mb-12 rounded-lg bg-[#241b54]/40 border border-[#826bff]/30 flex shrink-0 items-center justify-center group-hover:border-[#b1a6ec] group-hover:shadow-[0_0_20px_rgba(130,107,255,0.35)] transition-all duration-500">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 md:w-[22px] md:h-[22px] text-[#b1a6ec] drop-shadow-[0_0_8px_rgba(130,107,255,0.8)]">
                    <circle cx="12" cy="5" r="3" />
                    <circle cx="5" cy="19" r="3" />
                    <circle cx="19" cy="19" r="3" />
                    <line x1="12" y1="8" x2="5" y2="16" />
                    <line x1="12" y1="8" x2="19" y2="16" />
                  </svg>
                </div>
                <h3 className="text-xl md:text-2xl font-semibold text-white md:mb-4 tracking-tight leading-tight whitespace-nowrap md:whitespace-normal">Conexões de Valor</h3>
              </div>
              <p className="text-[14.5px] md:text-base text-slate-400 font-light leading-relaxed">
                Encurtamos caminhos ao conectar sua operação a um ecossistema exclusivo de soluções validadas pelo mercado.
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* SECTION 3: EXPANDABLE ACCORDION */}
      <div className="w-full relative z-10 pt-0 pb-16 md:pb-20 lg:pb-24">
        <div className="container mx-auto px-5 md:px-10 xl:px-16">
          <div className="border-t-[3px] border-white/10">
            {accordionData.map((item, index) => (
              <div key={index} className={index === accordionData.length - 1 ? "" : "border-b-[3px] border-white/10"}>
                {/* Accordion Header */}
                <button
                  onClick={() => toggleAccordion(index)}
                  aria-expanded={openIndex === index}
                  className="w-full flex items-center justify-between py-8 md:py-10 cursor-pointer group text-left"
                >
                  <h3 className={`text-2xl md:text-3xl lg:text-4xl font-medium tracking-tight transition-colors duration-300 ${openIndex === index ? 'text-white' : 'text-white group-hover:text-[#b1a6ec]'
                    }`}>
                    {item.title}
                  </h3>
                  <div className={`w-10 h-10 rounded-full border flex items-center justify-center flex-shrink-0 ml-6 transition-all duration-500 ${openIndex === index
                      ? 'border-[#826bff] bg-[#826bff]/15 rotate-45'
                      : 'border-white/20 group-hover:border-white/40'
                    }`}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/70">
                      <path d="M12 5v14" /><path d="M5 12h14" />
                    </svg>
                  </div>
                </button>

                {/* Accordion Content */}
                <AnimatePresence>
                  {openIndex === index && (
                    <m.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-10 md:pb-12 max-w-2xl">
                        <p className="text-[15px] md:text-xl text-slate-300/80 leading-relaxed font-light mb-8">
                          {item.description}
                        </p>
                        <div className="flex flex-wrap gap-3">
                          {item.tags.map((tag, tagIndex) => (
                            <span
                              key={tagIndex}
                              className="px-4 py-2 rounded-full border border-[#826bff]/45 text-sm text-[#b1a6ec] font-light"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>

    </section>
  );
};

export default EcossistemaRx;
