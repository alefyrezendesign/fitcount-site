import { useState, useRef, useEffect } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { Rocket, ShieldCheck, BarChart3, CalendarDays, TrendingUp, ChevronDown } from 'lucide-react';

const dynamicSentences = [
  'Ela precisa de margem protegida e segurança em cada operação fiscal.',
  'Ela precisa de dados claros para tomar decisões estratégicas.',
  'Ela precisa de previsibilidade para antecipar cenários com precisão.',
  'Ela precisa de estrutura para escalar com rentabilidade e resultados reais.',
];

const longestSentence = dynamicSentences.reduce(
  (longest, current) => (current.length > longest.length ? current : longest),
  '',
);

function useDynamicTypewriter(targetText: string): string {
  const [displayText, setDisplayText] = useState(targetText);
  const currentTextRef = useRef(targetText);

  useEffect(() => {
    if (currentTextRef.current === targetText) return;
    let cancelled = false;

    const runAnimation = async () => {
      const startText = currentTextRef.current;

      // Apaga a frase anterior caractere por caractere
      for (let i = startText.length; i >= 0; i--) {
        if (cancelled) return;
        const next = startText.substring(0, i);
        currentTextRef.current = next;
        setDisplayText(next);
        await new Promise((resolve) => setTimeout(resolve, 14));
      }

      // Digita a nova frase (ou permanece vazio se todos os cards estiverem fechados)
      for (let i = 1; i <= targetText.length; i++) {
        if (cancelled) return;
        const next = targetText.substring(0, i);
        currentTextRef.current = next;
        setDisplayText(next);
        await new Promise((resolve) => setTimeout(resolve, 22));
      }
    };

    void runAnimation();

    return () => {
      cancelled = true;
    };
  }, [targetText]);

  return displayText;
}

const items = [
  {
    id: '01',
    icon: ShieldCheck,
    title: 'Margem protegida',
    subtitle: 'Auditoria Tributária Contínua',
    content: 'Auditoria tributária contínua que devolve ao caixa o que nunca deveria ter saído. Monitoramos cada operação fiscal para garantir que seu negócio fitness não pague mais do que deve.'
  },
  {
    id: '02',
    icon: BarChart3,
    title: 'Clareza estratégica',
    subtitle: 'Dashboards & Indicadores',
    content: 'Dashboards e indicadores construídos para a realidade do mercado fitness. Visualize seus números com clareza e tome decisões baseadas em dados reais.'
  },
  {
    id: '03',
    icon: CalendarDays,
    title: 'Previsibilidade real',
    subtitle: 'Planejamento Financeiro',
    content: 'Planejamento financeiro sob medida, para decidir com meses de antecedência. Antecipe cenários e proteja o futuro da sua operação com projeções precisas.'
  },
  {
    id: '04',
    icon: TrendingUp,
    title: 'Crescimento escalável',
    subtitle: 'Estratégia de Expansão',
    content: 'Estruture sua operação para crescer sem perder rentabilidade. Modelagem financeira para abertura de novas unidades ou ampliação de forma segura e sustentável.'
  }
];

const EvolucaoMercado = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const autoExpandedRef = useRef(false);
  const autoExpandTimerRef = useRef<number | null>(null);

  const targetSentence = openIndex !== null ? dynamicSentences[openIndex] ?? '' : '';
  const typedSentence = useDynamicTypewriter(targetSentence);

  useEffect(() => {
    return () => {
      if (autoExpandTimerRef.current !== null) {
        window.clearTimeout(autoExpandTimerRef.current);
      }
    };
  }, []);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="bg-white pt-12 lg:pt-16 pb-24 lg:pb-32 font-sans relative overflow-hidden isolate">
      <div className="container mx-auto px-6 md:px-10 lg:px-12 max-w-7xl">
        <div className="flex flex-col lg:flex-row lg:items-start lg:gap-16 xl:gap-20">
          
          {/* Coluna Esquerda - Texto Sticky */}
          <m.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            onViewportEnter={() => {
              if (!autoExpandedRef.current) {
                autoExpandedRef.current = true;
                autoExpandTimerRef.current = window.setTimeout(() => {
                  setOpenIndex((prev) => (prev === null ? 0 : prev));
                }, 700);
              }
            }}
            className="lg:w-[40%] mb-12 lg:mb-0 lg:sticky lg:top-32 z-10"
          >
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left mx-auto lg:mx-0 max-w-2xl">
              
              {/* Badge - Agora usando as cores primary padrão */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full shadow-sm bg-primary-50 border border-primary-100 mb-6 transition-all hover:bg-primary-100">
                <span className="text-primary-600">
                  <Rocket size={14} strokeWidth={2.5} />
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-primary-700">
                  Evolução Estratégica
                </span>
              </div>
              
              {/* Título */}
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6 text-[#07111F]">
                O mercado <br />
                fitness está <br />
                <span className="font-light italic text-slate-500">evoluindo.</span>
              </h2>
              
              {/* Subtítulo dinâmico estilo typewriter vinculado ao accordion */}
              <div className="grid text-[15px] md:text-[1.1rem] text-slate-600 font-medium leading-relaxed max-w-lg mx-auto lg:mx-0">
                <p className="invisible col-start-1 row-start-1" aria-hidden="true">
                  Sua academia não precisa apenas mudar de contabilidade.{' '}
                  <span className="font-semibold">{longestSentence}</span>
                </p>
                <p className="col-start-1 row-start-1">
                  Sua academia não precisa apenas mudar de contabilidade.
                  {(typedSentence || openIndex !== null) && ' '}
                  <span className="text-[#07111F] font-semibold">
                    {typedSentence}
                    <m.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.7, repeat: Infinity }}
                      aria-hidden="true"
                      className="inline-block w-[2px] h-[17px] md:h-[19px] bg-primary-500 ml-1 align-middle"
                    />
                  </span>
                </p>
              </div>
              
            </div>
          </m.div>

          {/* Coluna Direita - Accordion */}
          <div className="lg:w-[60%] flex flex-col gap-4 z-10">
            {items.map((item, index) => {
              const isOpen = openIndex === index;
              const Icon = item.icon;

              return (
                <div 
                  key={item.id}
                  onClick={() => toggleAccordion(index)}
                  className={`
                    group rounded-[1.5rem] overflow-hidden cursor-pointer
                    transition-all duration-500 ease-out border
                    ${isOpen 
                      ? 'bg-white border-primary-200 shadow-[0_10px_40px_rgba(0,0,0,0.06)]' 
                      : 'bg-white border-slate-200 hover:border-primary-100 hover:shadow-[0_8px_20px_rgba(0,0,0,0.03)]'
                    }
                  `}
                >
                  {/* Cabeçalho do Accordion */}
                  <div className="flex items-center justify-between px-6 py-5 md:px-8 md:py-6 select-none">
                    <div className="flex items-center gap-5 md:gap-6">
                      <span className={`text-[13px] font-semibold tracking-widest tabular-nums transition-colors duration-400 ${isOpen ? 'text-primary-500' : 'text-slate-400'}`}>
                        {item.id}
                      </span>
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-400 ${isOpen ? 'bg-primary-50 text-primary-500' : 'bg-white border border-slate-200 text-slate-400 group-hover:bg-primary-50/50 group-hover:text-primary-500/70 group-hover:border-transparent'}`}>
                        <Icon size={24} strokeWidth={1.5} />
                      </div>
                      <h3 className={`font-bold text-[1.1rem] md:text-xl tracking-tight transition-colors duration-400 ${isOpen ? 'text-[#07111F]' : 'text-slate-700 group-hover:text-[#07111F]'}`}>
                        {item.title}
                      </h3>
                    </div>
                    
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] border ${isOpen ? 'bg-primary-500 border-primary-500 text-white rotate-180' : 'bg-white border-slate-200 text-slate-400 group-hover:border-primary-300 group-hover:text-primary-500 group-hover:bg-primary-50 group-hover:translate-y-[2px]'}`}>
                      <ChevronDown size={20} strokeWidth={2} />
                    </div>
                  </div>

                  {/* Conteúdo Expansível (Animado com Framer Motion) */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <m.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <div className="px-6 pb-6 md:px-8 md:pb-8 pt-0 md:ml-[112px]">
                           {/* Subtítulo usando cor primária em vez do azul claro antigo */}
                           <h4 className="text-primary-600 font-semibold text-[15px] mb-2">{item.subtitle}</h4>
                           <p className="text-slate-500 leading-relaxed text-[15px] md:text-base max-w-xl">
                             {item.content}
                           </p>
                        </div>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
};

export default EvolucaoMercado;
