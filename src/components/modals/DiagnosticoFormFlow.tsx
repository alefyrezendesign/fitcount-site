import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { m, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CornerDownLeft,
  Dumbbell,
  Flame,
  HeartPulse,
  LayoutGrid,
  Loader2,
  MapPin,
  Swords,
  Trophy,
} from 'lucide-react';
import { useModalSolucoes } from '../../hooks/useModalSolucoes';
import { CustomSelect } from './CustomSelect';
import { MinimalField, WhatsappIcon } from './FormPrimitives';
import { RD_CIDADES_API } from './rdStationHelpers';
import {
  CARGOS_EMPRESA,
  DIFICULDADES_CONTABEIS,
  ESTADOS_UF,
  FONTES_ORIGEM,
  INITIAL_DIAGNOSTICO_FIELDS,
  SEGMENTOS_NEGOCIO,
  extractDigits,
  maskBrazilianPhone,
  type CitySelection,
  type DiagnosticoFormFields,
  type SegmentOption,
} from './rdStationDiagnosticoConfig';

type FormPhase = 'preform' | 'step1' | 'step2' | 'success';
type SubmitState = 'idle' | 'submitting' | 'error';
type FieldErrors = Partial<Record<keyof DiagnosticoFormFields, string>>;

const SEGMENT_VALUES = SEGMENTOS_NEGOCIO.map((seg) => seg.value);

const SEGMENT_ICONS: Record<SegmentOption['iconName'], typeof Dumbbell> = {
  Dumbbell,
  Flame,
  HeartPulse,
  Swords,
  Trophy,
  Building2,
  LayoutGrid,
};

function validateStep1(fields: DiagnosticoFormFields): FieldErrors {
  const errors: FieldErrors = {};
  if (!fields.name.trim() || fields.name.trim().length < 2) {
    errors.name = 'Informe seu nome completo.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.trim())) {
    errors.email = 'Digite um e-mail válido.';
  }
  const phoneDigits = extractDigits(fields.mobilePhone);
  if (phoneDigits.length < 10 || phoneDigits.length > 11) {
    errors.mobilePhone = 'Informe um celular válido com DDD.';
  }
  if (!fields.city.trim() || fields.city.trim().length < 2) {
    errors.city = 'Informe a cidade do seu negócio.';
  }
  if (!fields.uf.trim()) {
    errors.uf = 'Selecione o estado.';
  }
  return errors;
}

function validateStep2(fields: DiagnosticoFormFields): FieldErrors {
  const errors: FieldErrors = {};
  if (!fields.segment.trim()) {
    errors.segment = 'Selecione o segmento do negócio.';
  }
  if (!fields.role.trim()) {
    errors.role = 'Selecione seu cargo na empresa.';
  }
  if (!fields.painPoint.trim()) {
    errors.painPoint = 'Selecione sua maior dificuldade contábil.';
  }
  if (!fields.source.trim()) {
    errors.source = 'Informe como nos conheceu.';
  }
  return errors;
}

export interface DiagnosticoFormFlowProps {
  theme?: 'light' | 'dark';
  active?: boolean;
  onClose?: () => void;
  onSubmittingChange?: (isSubmitting: boolean) => void;
  onPhaseChange?: () => void;
}

export function DiagnosticoFormFlow({
  theme = 'light',
  active = true,
  onClose,
  onSubmittingChange,
  onPhaseChange,
}: DiagnosticoFormFlowProps) {
  const isDark = theme === 'dark';
  const isModal = Boolean(onClose);
  const { ghostRef, rdStatus } = useModalSolucoes();

  const [phase, setPhase] = useState<FormPhase>('preform');
  const [direction, setDirection] = useState<1 | -1>(1);
  const [fields, setFields] = useState<DiagnosticoFormFields>(INITIAL_DIAGNOSTICO_FIELDS);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [submitError, setSubmitError] = useState('');
  const [pickingSegment, setPickingSegment] = useState<string | null>(null);

  // Optional non-blocking city suggestions backed by RD Station's cities API
  const [citySelection, setCitySelection] = useState<CitySelection | null>(null);
  const [citySuggestions, setCitySuggestions] = useState<CitySelection[]>([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const step1FormRef = useRef<HTMLFormElement>(null);
  const segmentSelectRef = useRef<HTMLButtonElement>(null);
  const pickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onSubmittingChange?.(submitState === 'submitting');
  }, [submitState, onSubmittingChange]);

  // Retry loading RD Station if a previous attempt failed when view becomes active
  useEffect(() => {
    if (active && rdStatus === 'error') {
      void ghostRef.current?.retryLoad();
    }
  }, [active, rdStatus, ghostRef]);

  useEffect(() => {
    return () => {
      if (pickTimerRef.current) {
        window.clearTimeout(pickTimerRef.current);
      }
    };
  }, []);

  const resetFlow = useCallback(() => {
    if (pickTimerRef.current) {
      window.clearTimeout(pickTimerRef.current);
      pickTimerRef.current = null;
    }
    setDirection(-1);
    setPhase('preform');
    setFields(INITIAL_DIAGNOSTICO_FIELDS);
    setErrors({});
    setSubmitState('idle');
    setSubmitError('');
    setPickingSegment(null);
    setCitySelection(null);
    setCitySuggestions([]);
    setShowCityDropdown(false);
  }, []);

  // Enter shortcut on Step 1 (scoped to modal when modal, or inside stageRef when inline)
  useEffect(() => {
    if (!active || phase !== 'step1') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key !== 'Enter' ||
        e.shiftKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      ) {
        return;
      }
      if (document.querySelector('[role="listbox"]')) return;

      const target = e.target as HTMLElement | null;
      if (!isModal && (!target || !stageRef.current?.contains(target))) {
        return;
      }

      if (
        target instanceof HTMLButtonElement &&
        target.getAttribute('aria-haspopup') !== 'listbox' &&
        target.type !== 'submit'
      ) {
        return;
      }

      e.preventDefault();
      step1FormRef.current?.requestSubmit();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [active, phase, isModal]);

  // Sync every field change to the shared hidden RD Station form
  useEffect(() => {
    if (!active) return;
    ghostRef.current?.syncFields(fields, citySelection);
  }, [active, fields, citySelection, ghostRef]);

  // Notify parent scroll container & focus first field when transitioning phases
  useEffect(() => {
    if (!active) return;
    onPhaseChange?.();
    if (phase === 'preform') return;

    const timer = window.setTimeout(() => {
      if (phase === 'step1') {
        nameInputRef.current?.focus({ preventScroll: !isModal });
      } else if (phase === 'step2') {
        segmentSelectRef.current?.focus({ preventScroll: !isModal });
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [active, phase, isModal, onPhaseChange]);

  // Fetch non-blocking city autocomplete suggestions when typing in Etapa 1
  useEffect(() => {
    if (!active || phase !== 'step1') return;
    const term = fields.city.trim();
    if (term.length < 2 || (citySelection && citySelection.name === term)) {
      return;
    }

    const controller = new AbortController();
    const debounce = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ term });
        if (fields.uf) params.set('state_acronym', fields.uf);
        const res = await fetch(`${RD_CIDADES_API}?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { cities?: CitySelection[] };
        setCitySuggestions((data.cities ?? []).slice(0, 6));
      } catch {
        // Silent fallback: Cidade remains a free text input
      }
    }, 240);

    return () => {
      window.clearTimeout(debounce);
      controller.abort();
    };
  }, [active, phase, fields.city, fields.uf, citySelection]);

  const handleSelectSegmentCard = useCallback((segmentValue: string) => {
    if (pickTimerRef.current) {
      window.clearTimeout(pickTimerRef.current);
    }
    setPickingSegment(segmentValue);
    setFields((prev) => ({ ...prev, segment: segmentValue }));
    setErrors((prev) => ({ ...prev, segment: undefined }));
    setDirection(1);

    pickTimerRef.current = window.setTimeout(() => {
      setPickingSegment(null);
      setPhase('step1');
      pickTimerRef.current = null;
    }, 180);
  }, []);

  const handleFieldValueChange = useCallback(
    (name: string, value: string) => {
      const key = name as keyof DiagnosticoFormFields;

      setFields((prev) => ({
        ...prev,
        [key]: key === 'mobilePhone' ? maskBrazilianPhone(value) : value,
      }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
      if (submitState === 'error') {
        setSubmitState('idle');
        setSubmitError('');
      }

      if (key === 'city') {
        setCitySelection(null);
        setShowCityDropdown(true);
        if (value.trim().length < 2) {
          setCitySuggestions([]);
        }
      }
    },
    [submitState],
  );

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      handleFieldValueChange(e.target.name, e.target.value);
    },
    [handleFieldValueChange],
  );

  const handlePickCitySuggestion = useCallback((city: CitySelection) => {
    setCitySelection(city);
    setFields((prev) => ({
      ...prev,
      city: city.name,
      uf: prev.uf || city.state || prev.uf,
    }));
    setErrors((prev) => ({
      ...prev,
      city: undefined,
      uf: prev.uf || city.state ? undefined : prev.uf,
    }));
    setShowCityDropdown(false);
    setCitySuggestions([]);
  }, []);

  const handleStep1Submit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      setShowCityDropdown(false);
      const stepErrors = validateStep1(fields);
      if (Object.keys(stepErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...stepErrors }));
        const firstInvalidKey = Object.keys(stepErrors)[0];
        const target = stageRef.current?.querySelector<HTMLElement>(
          `[name="${firstInvalidKey}"]`,
        );
        target?.focus();
        return;
      }
      setDirection(1);
      setPhase('step2');
    },
    [fields],
  );

  const handleBackToStep1 = useCallback(() => {
    if (submitState === 'submitting') return;
    setDirection(-1);
    setSubmitError('');
    setSubmitState('idle');
    setPhase('step1');
  }, [submitState]);

  const handleFinalSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (submitState === 'submitting') return;

      const stepErrors = validateStep2(fields);
      if (Object.keys(stepErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...stepErrors }));
        const firstInvalidKey = Object.keys(stepErrors)[0];
        const target = stageRef.current?.querySelector<HTMLElement>(
          `[name="${firstInvalidKey}"]`,
        );
        target?.focus();
        return;
      }

      if (!ghostRef.current) {
        setSubmitState('error');
        setSubmitError(
          'A integração com o RD Station não foi inicializada. Recarregue a página ou tente novamente.',
        );
        return;
      }

      setSubmitState('submitting');
      setSubmitError('');

      try {
        await ghostRef.current.submit(fields, citySelection);
        setSubmitState('idle');
        setDirection(1);
        setPhase('success');
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Não foi possível concluir sua solicitação no momento. Tente novamente.';
        setSubmitState('error');
        setSubmitError(message);
      }
    },
    [fields, citySelection, submitState, ghostRef],
  );

  const underlineFieldClass = (err?: string) =>
    `w-full bg-transparent border-0 border-b-2 px-0 py-3 text-base sm:text-[17px] font-normal outline-none rounded-none transition-colors duration-200 ${
      isDark
        ? `text-white placeholder:text-slate-500 ${
            err
              ? 'border-red-400 focus:border-red-400'
              : 'border-white/20 hover:border-white/40 focus:border-primary-500'
          }`
        : `text-[#07111F] placeholder:text-slate-300 ${
            err
              ? 'border-red-400 focus:border-red-500'
              : 'border-slate-200 hover:border-slate-300 focus:border-primary-500'
          }`
    }`;

  const primaryTagLabel = isModal ? 'Diagnóstico Estratégico' : 'Atendimento Especializado';

  const firstName = fields.name.trim().split(/\s+/)[0] || '';
  const visibleCitySuggestions =
    fields.city.trim().length >= 2 &&
    !(citySelection && citySelection.name === fields.city.trim())
      ? citySuggestions
      : [];

  return (
    <div ref={stageRef} className="w-full">
      <AnimatePresence mode="wait" custom={direction}>
        {/* ══ PRÉ-FORMULÁRIO: SELEÇÃO DE SEGMENTO ══ */}
        {phase === 'preform' && (
          <m.div
            key="preform"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={`mb-3 sm:mb-3.5 ${isModal ? 'pr-10 sm:pr-14' : ''}`}>
              <span
                className={`inline-flex items-center px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full border text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] leading-tight ${
                  isDark
                    ? 'bg-primary-500/20 border-primary-500/40 text-primary-300'
                    : 'bg-primary-50 border-primary-100 text-primary-600'
                }`}
              >
                {primaryTagLabel}
              </span>
            </div>

            <h2
              id={isModal ? 'diagnostico-modal-title' : undefined}
              className={`text-[1.45rem] sm:text-3xl ${
                isModal ? 'lg:text-[2.25rem]' : 'lg:text-[2rem]'
              } font-bold tracking-tight leading-[1.15] ${
                isDark ? 'text-white' : 'text-[#07111F]'
              }`}
            >
              Qual o segmento do seu negócio?
            </h2>

            <p
              className={`text-[13.5px] sm:text-[15px] font-normal mt-1.5 sm:mt-2 mb-5 sm:mb-8 max-w-xl ${
                isDark ? 'text-slate-300/80' : 'text-slate-500'
              }`}
            >
              {isModal
                ? 'Escolha uma das opções abaixo para personalizarmos a sua análise.'
                : 'Selecione o segmento do seu negócio para conectarmos você ao especialista ideal.'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3.5">
              {SEGMENTOS_NEGOCIO.map((item, idx) => {
                const Icon = SEGMENT_ICONS[item.iconName];
                const isSelected =
                  pickingSegment === item.value ||
                  (!pickingSegment && fields.segment === item.value);
                const isLastOdd = idx === SEGMENTOS_NEGOCIO.length - 1;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleSelectSegmentCard(item.value)}
                    className={`group relative text-left rounded-xl sm:rounded-2xl border px-3.5 py-3 sm:px-5 sm:py-4 transition-all duration-200 cursor-pointer flex items-center gap-3 sm:gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                      isLastOdd ? 'md:col-span-2' : ''
                    } ${
                      isDark
                        ? isSelected
                          ? 'border-primary-500 bg-primary-500/15 shadow-[0_10px_28px_rgba(229,75,65,0.2)]'
                          : 'border-white/10 bg-white/[0.04] hover:border-primary-500/70 hover:bg-white/[0.07] hover:-translate-y-0.5'
                        : isSelected
                          ? 'border-primary-500 bg-primary-50/70 shadow-[0_10px_28px_rgba(229,75,65,0.12)]'
                          : 'border-slate-200/90 bg-white hover:border-primary-400 hover:shadow-[0_10px_28px_rgba(15,23,42,0.06)] hover:-translate-y-0.5'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg sm:rounded-xl transition-colors duration-200 ${
                        isDark
                          ? isSelected
                            ? 'bg-primary-500 text-white'
                            : 'bg-white/5 text-slate-300 group-hover:bg-primary-500/20 group-hover:text-primary-400'
                          : isSelected
                            ? 'bg-primary-500 text-white'
                            : 'bg-slate-100/80 text-slate-600 group-hover:bg-primary-50 group-hover:text-primary-600'
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.9} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <span
                        className={`block text-[14px] sm:text-[15px] font-semibold leading-snug transition-colors ${
                          isDark
                            ? 'text-white group-hover:text-primary-300'
                            : 'text-[#07111F] group-hover:text-primary-700'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span
                        className={`block text-[12px] font-normal mt-0.5 leading-snug sm:truncate ${
                          isDark ? 'text-slate-400' : 'text-slate-400'
                        }`}
                      >
                        {item.subtitle}
                      </span>
                    </div>

                    <div className="shrink-0">
                      {isSelected ? (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-500 text-white">
                          <Check size={13} strokeWidth={3} />
                        </span>
                      ) : (
                        <ArrowRight
                          size={16}
                          className={`group-hover:text-primary-500 group-hover:translate-x-1 transition-all ${
                            isDark ? 'text-slate-500' : 'text-slate-300'
                          }`}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </m.div>
        )}

        {/* ══ ETAPA 1 DE 2: DADOS DE CONTATO ══ */}
        {phase === 'step1' && (
          <m.form
            ref={step1FormRef}
            key="step1"
            id={isModal ? 'diagnostico-step1-form' : 'contato-step1-form'}
            custom={direction}
            initial={{ opacity: 0, y: direction > 0 ? 28 : -28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: direction > 0 ? -28 : 28 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleStep1Submit}
            noValidate
            className="py-1"
          >
            <StepTagsRow
              step={1}
              segment={fields.segment}
              primaryTagLabel={primaryTagLabel}
              isDark={isDark}
              isModal={isModal}
            />

            <h2
              id={isModal ? 'diagnostico-modal-title' : undefined}
              className={`text-[1.45rem] sm:text-3xl ${
                isModal ? 'lg:text-[2.25rem]' : 'lg:text-[2rem]'
              } font-bold tracking-tight leading-[1.15] ${
                isDark ? 'text-white' : 'text-[#07111F]'
              }`}
            >
              Dados de contato
            </h2>
            <p
              className={`text-[13.5px] sm:text-[15px] font-normal mt-1.5 sm:mt-2 mb-6 sm:mb-9 ${
                isDark ? 'text-slate-300/80' : 'text-slate-500'
              }`}
            >
              {isModal
                ? 'Como nossa equipe pode falar com você para apresentar a análise?'
                : 'Como nosso time de especialistas pode entrar em contato com você?'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 lg:gap-x-10 gap-y-6 sm:gap-y-8">
              <div className="md:col-span-6">
                <MinimalField
                  id={isModal ? 'diag-name' : 'contato-name'}
                  label="Nome*"
                  error={errors.name}
                  isDark={isDark}
                >
                  <input
                    ref={nameInputRef}
                    id={isModal ? 'diag-name' : 'contato-name'}
                    name="name"
                    type="text"
                    placeholder="Digite seu nome completo"
                    autoComplete="name"
                    value={fields.name}
                    onChange={handleInputChange}
                    aria-invalid={Boolean(errors.name)}
                    className={underlineFieldClass(errors.name)}
                  />
                </MinimalField>
              </div>

              <div className="md:col-span-6">
                <MinimalField
                  id={isModal ? 'diag-email' : 'contato-email'}
                  label="Email*"
                  error={errors.email}
                  isDark={isDark}
                >
                  <input
                    id={isModal ? 'diag-email' : 'contato-email'}
                    name="email"
                    type="email"
                    placeholder="nome@suaempresa.com.br"
                    autoComplete="email"
                    value={fields.email}
                    onChange={handleInputChange}
                    aria-invalid={Boolean(errors.email)}
                    className={underlineFieldClass(errors.email)}
                  />
                </MinimalField>
              </div>

              <div className="md:col-span-4">
                <MinimalField
                  id={isModal ? 'diag-phone' : 'contato-phone'}
                  label="Celular*"
                  error={errors.mobilePhone}
                  isDark={isDark}
                >
                  <input
                    id={isModal ? 'diag-phone' : 'contato-phone'}
                    name="mobilePhone"
                    type="tel"
                    inputMode="tel"
                    placeholder="(11) 99999-9999"
                    autoComplete="tel"
                    value={fields.mobilePhone}
                    onChange={handleInputChange}
                    aria-invalid={Boolean(errors.mobilePhone)}
                    className={underlineFieldClass(errors.mobilePhone)}
                  />
                </MinimalField>
              </div>

              <div className="md:col-span-5 relative">
                <MinimalField
                  id={isModal ? 'diag-city' : 'contato-city'}
                  label="Cidade*"
                  error={errors.city}
                  isDark={isDark}
                >
                  <input
                    id={isModal ? 'diag-city' : 'contato-city'}
                    name="city"
                    type="text"
                    placeholder="Ex: São Paulo"
                    autoComplete="address-level2"
                    value={fields.city}
                    onChange={handleInputChange}
                    onFocus={() => setShowCityDropdown(true)}
                    onBlur={() => {
                      window.setTimeout(() => setShowCityDropdown(false), 160);
                    }}
                    aria-invalid={Boolean(errors.city)}
                    className={underlineFieldClass(errors.city)}
                  />
                </MinimalField>

                {showCityDropdown && visibleCitySuggestions.length > 0 && (
                  <ul
                    role="listbox"
                    aria-label="Sugestões de cidades"
                    className={`absolute left-0 right-0 top-full mt-2 z-30 rounded-2xl border max-h-52 overflow-y-auto py-1.5 ${
                      isDark
                        ? 'border-white/15 bg-[#0e1523] shadow-[0_20px_50px_rgba(0,0,0,0.65)]'
                        : 'border-slate-200 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.12)]'
                    }`}
                  >
                    {visibleCitySuggestions.map((city) => (
                      <li key={`${city.id}-${city.name}-${city.state}`}>
                        <button
                          type="button"
                          onMouseDown={(ev) => {
                            ev.preventDefault();
                            handlePickCitySuggestion(city);
                          }}
                          className={`group w-full text-left px-4 py-2.5 text-sm hover:bg-primary-500 hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer ${
                            isDark ? 'text-slate-200' : 'text-slate-700'
                          }`}
                        >
                          <MapPin
                            size={14}
                            className="text-primary-500 group-hover:text-white shrink-0 transition-colors"
                          />
                          <span className="font-medium">{city.name}</span>
                          <span className="text-slate-400 group-hover:text-white/80 text-xs ml-auto transition-colors">
                            {city.state}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="md:col-span-3">
                <MinimalField
                  id={isModal ? 'diag-uf' : 'contato-uf'}
                  label="Estado*"
                  error={errors.uf}
                  isDark={isDark}
                >
                  <CustomSelect
                    id={isModal ? 'diag-uf' : 'contato-uf'}
                    name="uf"
                    value={fields.uf}
                    options={ESTADOS_UF}
                    placeholder="Estado"
                    error={errors.uf}
                    theme={theme}
                    onChange={handleFieldValueChange}
                  />
                </MinimalField>
              </div>
            </div>

            <div className="mt-7 sm:mt-10 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  setDirection(-1);
                  setPhase('preform');
                }}
                className={`w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 text-sm font-medium transition-colors cursor-pointer py-2 ${
                  isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-500 hover:text-[#07111F]'
                }`}
              >
                <ArrowLeft size={15} />
                Alterar segmento
              </button>

              <div className="flex items-center gap-4 w-full sm:w-auto">
                <button
                  type="submit"
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 sm:py-4 rounded-full bg-primary-500 text-white font-bold text-[15px] hover:bg-primary-600 shadow-[0_10px_30px_rgba(229,75,65,0.28)] hover:shadow-[0_14px_34px_rgba(229,75,65,0.35)] transition-all cursor-pointer"
                >
                  Continuar
                  <ArrowRight
                    size={17}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </button>

                <span
                  className={`hidden lg:inline-flex items-center gap-1.5 text-xs ${
                    isDark ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  pressione{' '}
                  <strong
                    className={`font-semibold ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    Enter
                  </strong>
                  <CornerDownLeft size={12} />
                </span>
              </div>
            </div>
          </m.form>
        )}

        {/* ══ ETAPA 2 DE 2: SOBRE O SEU NEGÓCIO ══ */}
        {phase === 'step2' && (
          <m.form
            key="step2"
            id={isModal ? 'diagnostico-step2-form' : 'contato-step2-form'}
            custom={direction}
            initial={{ opacity: 0, y: direction > 0 ? 28 : -28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: direction > 0 ? -28 : 28 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleFinalSubmit}
            noValidate
            className="py-1"
          >
            <StepTagsRow
              step={2}
              segment={fields.segment}
              primaryTagLabel={primaryTagLabel}
              isDark={isDark}
              isModal={isModal}
            />

            <h2
              id={isModal ? 'diagnostico-modal-title' : undefined}
              className={`text-[1.45rem] sm:text-3xl ${
                isModal ? 'lg:text-[2.25rem]' : 'lg:text-[2rem]'
              } font-bold tracking-tight leading-[1.15] ${
                isDark ? 'text-white' : 'text-[#07111F]'
              }`}
            >
              Sobre o seu negócio
            </h2>
            <p
              className={`text-[13.5px] sm:text-[15px] font-normal mt-1.5 sm:mt-2 mb-6 sm:mb-9 ${
                isDark ? 'text-slate-300/80' : 'text-slate-500'
              }`}
            >
              {isModal
                ? 'Para direcionarmos seu diagnóstico aos pontos mais estratégicos da sua operação.'
                : 'Conte um pouco sobre a sua operação para personalizarmos o seu atendimento.'}
            </p>

            {submitState === 'error' && submitError && (
              <div
                role="alert"
                className={`mb-8 flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${
                  isDark
                    ? 'border-red-500/30 bg-red-500/10 text-red-300'
                    : 'border-red-200 bg-red-50/80 text-red-700'
                }`}
              >
                <AlertCircle
                  size={18}
                  className={`shrink-0 mt-0.5 ${isDark ? 'text-red-400' : 'text-red-500'}`}
                />
                <div className="text-sm leading-snug">
                  <p className="font-semibold">Não foi possível enviar sua solicitação</p>
                  <p className={`mt-0.5 ${isDark ? 'text-red-300/90' : 'text-red-600'}`}>
                    {submitError}
                  </p>
                </div>
              </div>
            )}

            {rdStatus === 'error' && submitState !== 'error' && (
              <div
                className={`mb-8 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
                  isDark
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                    : 'border-amber-200 bg-amber-50/90 text-amber-800'
                }`}
              >
                <span>
                  Instabilidade ao conectar com o serviço de envio. Tente reconectar antes de enviar.
                </span>
                <button
                  type="button"
                  onClick={() => void ghostRef.current?.retryLoad()}
                  className="shrink-0 font-bold underline cursor-pointer"
                >
                  Reconectar
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 sm:gap-y-8">
              <MinimalField
                id={isModal ? 'diag-segment' : 'contato-segment'}
                label="Qual o segmento do seu negócio?*"
                error={errors.segment}
                isDark={isDark}
              >
                <CustomSelect
                  ref={segmentSelectRef}
                  id={isModal ? 'diag-segment' : 'contato-segment'}
                  name="segment"
                  value={fields.segment}
                  options={SEGMENT_VALUES}
                  placeholder="Selecione"
                  disabled={submitState === 'submitting'}
                  error={errors.segment}
                  theme={theme}
                  onChange={handleFieldValueChange}
                />
              </MinimalField>

              <MinimalField
                id={isModal ? 'diag-role' : 'contato-role'}
                label="Qual seu cargo na empresa?*"
                error={errors.role}
                isDark={isDark}
              >
                <CustomSelect
                  id={isModal ? 'diag-role' : 'contato-role'}
                  name="role"
                  value={fields.role}
                  options={CARGOS_EMPRESA}
                  placeholder="Selecione"
                  disabled={submitState === 'submitting'}
                  error={errors.role}
                  theme={theme}
                  onChange={handleFieldValueChange}
                />
              </MinimalField>

              <MinimalField
                id={isModal ? 'diag-painPoint' : 'contato-painPoint'}
                label="Qual sua maior dificuldade contábil?*"
                error={errors.painPoint}
                isDark={isDark}
              >
                <CustomSelect
                  id={isModal ? 'diag-painPoint' : 'contato-painPoint'}
                  name="painPoint"
                  value={fields.painPoint}
                  options={DIFICULDADES_CONTABEIS}
                  placeholder="Selecione"
                  disabled={submitState === 'submitting'}
                  error={errors.painPoint}
                  theme={theme}
                  onChange={handleFieldValueChange}
                />
              </MinimalField>

              <MinimalField
                id={isModal ? 'diag-source' : 'contato-source'}
                label="Como você nos conheceu?*"
                error={errors.source}
                isDark={isDark}
              >
                <CustomSelect
                  id={isModal ? 'diag-source' : 'contato-source'}
                  name="source"
                  value={fields.source}
                  options={FONTES_ORIGEM}
                  placeholder="Selecione"
                  disabled={submitState === 'submitting'}
                  error={errors.source}
                  theme={theme}
                  onChange={handleFieldValueChange}
                />
              </MinimalField>
            </div>

            <div className="mt-8 sm:mt-12 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <button
                type="button"
                onClick={handleBackToStep1}
                disabled={submitState === 'submitting'}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border text-sm font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isDark
                    ? 'border-white/15 bg-white/5 text-slate-200 hover:text-white hover:border-white/30 hover:bg-white/10'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-[#07111F] hover:border-slate-300'
                }`}
              >
                <ArrowLeft size={16} />
                Voltar
              </button>

              <button
                type="submit"
                disabled={submitState === 'submitting'}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 sm:px-9 py-3.5 sm:py-4 rounded-full bg-primary-500 text-white font-bold text-[15px] hover:bg-primary-600 shadow-[0_10px_30px_rgba(229,75,65,0.28)] hover:shadow-[0_14px_34px_rgba(229,75,65,0.35)] transition-all cursor-pointer disabled:opacity-75 disabled:cursor-wait"
              >
                {submitState === 'submitting' ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Enviando solicitação...
                  </>
                ) : (
                  <>
                    {isModal ? 'Solicitar meu diagnóstico' : 'Enviar solicitação'}
                    <ArrowRight
                      size={17}
                      className="group-hover:translate-x-0.5 transition-transform"
                    />
                  </>
                )}
              </button>
            </div>
          </m.form>
        )}

        {/* ══ TELA DE SUCESSO ══ */}
        {phase === 'success' && (
          <m.div
            key="success"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl mx-auto text-center py-4 sm:py-10"
          >
            <m.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.08, stiffness: 320, damping: 20 }}
              className={`mx-auto mb-5 sm:mb-6 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border ${
                isDark
                  ? 'border-emerald-500/30 bg-emerald-500/15 shadow-[0_12px_30px_rgba(16,185,129,0.2)]'
                  : 'border-emerald-200 bg-emerald-50 shadow-[0_12px_30px_rgba(16,185,129,0.16)]'
              }`}
            >
              <CheckCircle2
                size={32}
                className={isDark ? 'text-emerald-400' : 'text-emerald-600'}
              />
            </m.div>

            <span
              className={`inline-block text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] mb-2.5 sm:mb-3 ${
                isDark ? 'text-emerald-400' : 'text-emerald-600'
              }`}
            >
              {isModal ? 'Diagnóstico solicitado' : 'Solicitação recebida'}
            </span>

            <h2
              id={isModal ? 'diagnostico-modal-title' : undefined}
              className={`text-2xl sm:text-4xl font-bold tracking-tight mb-3 sm:mb-4 ${
                isDark ? 'text-white' : 'text-[#07111F]'
              }`}
            >
              {firstName
                ? `Recebemos seus dados, ${firstName}!`
                : 'Solicitação enviada com sucesso!'}
            </h2>

            <p
              className={`text-[15px] sm:text-lg leading-relaxed max-w-xl mx-auto mb-7 sm:mb-10 ${
                isDark ? 'text-slate-300/85' : 'text-slate-500'
              }`}
            >
              Nossa equipe já recebeu as informações sobre{' '}
              <strong className={`font-semibold ${isDark ? 'text-white' : 'text-[#07111F]'}`}>
                {fields.segment}
              </strong>{' '}
              {isModal
                ? 'e entrará em contato em breve para apresentar o diagnóstico estratégico da sua operação.'
                : 'e entrará em contato em breve para conversar com você e apoiar a sua operação.'}
            </p>

            <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onClose ?? resetFlow}
                className={`w-full sm:w-auto inline-flex items-center justify-center sm:min-w-[200px] px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-bold text-[15px] whitespace-nowrap transition-colors cursor-pointer ${
                  isDark
                    ? 'border border-white/15 bg-white/5 text-white hover:bg-white/10 hover:border-white/30'
                    : 'bg-[#07111F] text-white hover:bg-slate-800'
                }`}
              >
                {isModal ? 'Voltar ao site' : 'Nova solicitação'}
              </button>

              <a
                href="https://www.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 sm:min-w-[230px] px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-primary-500 text-white font-bold text-[15px] whitespace-nowrap hover:bg-primary-600 shadow-[0_10px_30px_rgba(229,75,65,0.28)] hover:shadow-[0_14px_34px_rgba(229,75,65,0.35)] transition-all cursor-pointer"
              >
                <WhatsappIcon className="w-[18px] h-[18px] shrink-0" />
                Falar com especialista
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StepTagsRow({
  step,
  segment,
  primaryTagLabel,
  isDark,
  isModal,
}: {
  step: 1 | 2;
  segment: string;
  primaryTagLabel: string;
  isDark: boolean;
  isModal: boolean;
}) {
  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 sm:gap-2 mb-3 sm:mb-3.5 ${
        isModal ? 'pr-10 sm:pr-14' : ''
      }`}
    >
      <span
        className={`inline-flex items-center px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full border text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] leading-tight ${
          isDark
            ? 'bg-primary-500/20 border-primary-500/40 text-primary-300'
            : 'bg-primary-50 border-primary-100 text-primary-600'
        }`}
      >
        {primaryTagLabel}
      </span>
      {segment && (
        <span
          className={`inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full border text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] leading-tight ${
            isDark
              ? 'bg-white/[0.06] border-white/15 text-white'
              : 'bg-slate-100 border-slate-200/80 text-slate-700'
          }`}
        >
          <CheckCircle2
            size={14}
            strokeWidth={2.25}
            className="shrink-0 text-primary-500"
          />
          <span className="min-w-0 break-words">{segment}</span>
        </span>
      )}
      <span
        className={`inline-flex items-center px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full border text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] leading-tight ${
          isDark
            ? 'bg-white/[0.04] border-white/10 text-slate-300'
            : 'bg-slate-100/80 border-slate-200/80 text-slate-600'
        }`}
      >
        Etapa {step} de 2
      </span>
    </div>
  );
}
