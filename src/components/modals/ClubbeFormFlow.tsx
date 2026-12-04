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
  Check,
  CheckCircle2,
  CornerDownLeft,
  Eye,
  Handshake,
  Layers,
  Loader2,
  MapPin,
  Rocket,
} from 'lucide-react';
import { useModalRxSolucoes } from '../../hooks/useModalRxSolucoes';
import { whatsappUrl } from '../../utils/whatsapp';
import { MinimalField, WhatsappIcon } from './FormPrimitives';
import {
  extractDigits,
  maskBrazilianPhone,
  type CitySelection,
} from './rdStationDiagnosticoConfig';
import {
  CLUBBE_INTEREST_OPTIONS,
  INITIAL_CLUBBE_FIELDS,
  type ClubbeFormFields,
  type ClubbeInterestOption,
} from './rdStationClubbeConfig';
import { RD_CIDADES_API } from './rdStationHelpers';

type ClubbePhase = 'preform' | 'form' | 'success';
type SubmitState = 'idle' | 'submitting' | 'error';
type FieldErrors = Partial<Record<keyof ClubbeFormFields, string>>;

const INTEREST_ICONS: Record<ClubbeInterestOption['iconName'], typeof Rocket> = {
  Rocket,
  Layers,
  Eye,
  Handshake,
};

function validateClubbeForm(fields: ClubbeFormFields): FieldErrors {
  const errors: FieldErrors = {};
  if (!fields.name.trim() || fields.name.trim().length < 2) {
    errors.name = 'Informe seu nome completo.';
  }
  const phoneDigits = extractDigits(fields.phone);
  if (phoneDigits.length < 10 || phoneDigits.length > 11) {
    errors.phone = 'Informe um telefone válido com DDD.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.trim())) {
    errors.email = 'Digite um e-mail válido.';
  }
  if (!fields.company.trim() || fields.company.trim().length < 2) {
    errors.company = 'Informe o nome da empresa.';
  }
  if (!fields.city.trim() || fields.city.trim().length < 2) {
    errors.city = 'Informe a cidade da empresa.';
  }
  if (!fields.challenge.trim() || fields.challenge.trim().length < 3) {
    errors.challenge = 'Descreva o principal desafio.';
  }
  if (!fields.interest.trim()) {
    errors.interest = 'Selecione uma opção.';
  }
  return errors;
}

export interface ClubbeFormFlowProps {
  active?: boolean;
  onClose: () => void;
  onSubmittingChange?: (isSubmitting: boolean) => void;
  onPhaseChange?: () => void;
}

export function ClubbeFormFlow({
  active = true,
  onClose,
  onSubmittingChange,
  onPhaseChange,
}: ClubbeFormFlowProps) {
  const { clubbeGhostRef, rdStatus } = useModalRxSolucoes();

  const [phase, setPhase] = useState<ClubbePhase>('preform');
  const [direction, setDirection] = useState<1 | -1>(1);
  const [fields, setFields] = useState<ClubbeFormFields>(INITIAL_CLUBBE_FIELDS);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [submitError, setSubmitError] = useState('');
  const [pickingInterest, setPickingInterest] = useState<string | null>(null);

  const [citySelection, setCitySelection] = useState<CitySelection | null>(null);
  const [citySuggestions, setCitySuggestions] = useState<CitySelection[]>([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const pickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onSubmittingChange?.(submitState === 'submitting');
  }, [submitState, onSubmittingChange]);

  useEffect(() => {
    if (active && rdStatus === 'error') {
      void clubbeGhostRef.current?.retryLoad();
    }
  }, [active, rdStatus, clubbeGhostRef]);

  useEffect(() => {
    return () => {
      if (pickTimerRef.current) {
        window.clearTimeout(pickTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    clubbeGhostRef.current?.syncFields(fields, citySelection);
  }, [active, fields, citySelection, clubbeGhostRef]);

  useEffect(() => {
    if (!active) return;
    onPhaseChange?.();
    if (phase !== 'form') return;

    const timer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [active, phase, onPhaseChange]);

  useEffect(() => {
    if (!active || phase !== 'form') return;
    const term = fields.city.trim();
    if (term.length < 2 || (citySelection && citySelection.name === term)) {
      return;
    }

    const controller = new AbortController();
    const debounce = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ term });
        const res = await fetch(`${RD_CIDADES_API}?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { cities?: CitySelection[] };
        setCitySuggestions((data.cities ?? []).slice(0, 6));
      } catch {
        // Silent fallback: Cidade remains free text
      }
    }, 240);

    return () => {
      window.clearTimeout(debounce);
      controller.abort();
    };
  }, [active, phase, fields.city, citySelection]);

  useEffect(() => {
    if (!active || phase !== 'form') return;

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
      const target = e.target as HTMLElement | null;
      if (target instanceof HTMLButtonElement && target.type !== 'submit') {
        return;
      }
      if (showCityDropdown) return;

      e.preventDefault();
      formRef.current?.requestSubmit();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [active, phase, showCityDropdown]);

  const handleSelectInterest = useCallback((interestValue: string) => {
    if (pickTimerRef.current) {
      window.clearTimeout(pickTimerRef.current);
    }
    setPickingInterest(interestValue);
    setFields((prev) => ({ ...prev, interest: interestValue }));
    setErrors((prev) => ({ ...prev, interest: undefined }));
    setDirection(1);

    pickTimerRef.current = window.setTimeout(() => {
      setPickingInterest(null);
      setPhase('form');
      pickTimerRef.current = null;
    }, 180);
  }, []);

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      const key = name as keyof ClubbeFormFields;

      setFields((prev) => ({
        ...prev,
        [key]: key === 'phone' ? maskBrazilianPhone(value) : value,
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

  const handlePickCitySuggestion = useCallback((city: CitySelection) => {
    setCitySelection(city);
    setFields((prev) => ({ ...prev, city: city.name }));
    setErrors((prev) => ({ ...prev, city: undefined }));
    setShowCityDropdown(false);
    setCitySuggestions([]);
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (submitState === 'submitting') return;
      setShowCityDropdown(false);

      const formErrors = validateClubbeForm(fields);
      if (Object.keys(formErrors).length > 0) {
        setErrors(formErrors);
        const firstInvalidKey = Object.keys(formErrors)[0];
        const target = stageRef.current?.querySelector<HTMLElement>(
          `[name="${firstInvalidKey}"]`,
        );
        target?.focus();
        return;
      }

      if (!clubbeGhostRef.current) {
        setSubmitState('error');
        setSubmitError(
          'A integração com o RD Station não foi inicializada. Recarregue a página ou tente novamente.',
        );
        return;
      }

      setSubmitState('submitting');
      setSubmitError('');

      try {
        await clubbeGhostRef.current.submit(fields, citySelection);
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
    [fields, citySelection, submitState, clubbeGhostRef],
  );

  const underlineClass = (err?: string) =>
    `w-full bg-transparent border-0 border-b-2 px-0 py-3 text-base sm:text-[17px] font-normal text-[#07111F] placeholder:text-slate-300 outline-none rounded-none transition-colors duration-200 ${
      err
        ? 'border-red-400 focus:border-red-500'
        : 'border-slate-200 hover:border-slate-300 focus:border-[#826bff]'
    }`;

  const firstName = fields.name.trim().split(/\s+/)[0] || '';
  const visibleCitySuggestions =
    fields.city.trim().length >= 2 &&
    !(citySelection && citySelection.name === fields.city.trim())
      ? citySuggestions
      : [];

  return (
    <div ref={stageRef} className="w-full">
      <AnimatePresence mode="wait" custom={direction}>
        {/* ══ PRÉ-FORMULÁRIO: O QUE VOCÊ QUER CONHECER? ══ */}
        {phase === 'preform' && (
          <m.div
            key="clubbe-preform"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-3 sm:mb-3.5 pr-10 sm:pr-14">
              <span className="inline-flex items-center px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full border border-[#b1a6ec]/70 bg-[#826bff]/10 text-[#5f48e0] text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] leading-tight">
                Ecossistema CLUBBE
              </span>
            </div>

            <h2
              id="clubbe-modal-title"
              className="text-[1.45rem] sm:text-3xl lg:text-[2.25rem] font-bold tracking-tight leading-[1.15] text-[#07111F]"
            >
              O que você quer conhecer?
            </h2>

            <p className="text-[13.5px] sm:text-[15px] font-normal mt-1.5 sm:mt-2 mb-5 sm:mb-8 max-w-xl text-slate-500">
              Conte para nós o momento da sua empresa e descubra as soluções sob medida para o seu crescimento.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3.5">
              {CLUBBE_INTEREST_OPTIONS.map((item) => {
                const Icon = INTEREST_ICONS[item.iconName];
                const isSelected =
                  pickingInterest === item.value ||
                  (!pickingInterest && fields.interest === item.value);

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleSelectInterest(item.value)}
                    className={`group relative text-left rounded-xl sm:rounded-2xl border px-3.5 py-4 sm:px-5 sm:py-5 transition-all duration-200 cursor-pointer flex items-start sm:items-center gap-3 sm:gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#826bff] ${
                      isSelected
                        ? 'border-[#826bff] bg-[#826bff]/[0.07] shadow-[0_10px_28px_rgba(130,107,255,0.16)]'
                        : 'border-slate-200/90 bg-white hover:border-[#b1a6ec] hover:shadow-[0_10px_28px_rgba(15,23,42,0.06)] hover:-translate-y-0.5'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg sm:rounded-xl transition-colors duration-200 mt-0.5 sm:mt-0 ${
                        isSelected
                          ? 'bg-[#826bff] text-white'
                          : 'bg-slate-100/80 text-slate-600 group-hover:bg-[#826bff]/15 group-hover:text-[#5f48e0]'
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.9} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <span className="block text-[15px] sm:text-[16px] font-semibold leading-snug text-[#07111F] group-hover:text-[#5f48e0] transition-colors">
                        {item.label}
                      </span>
                      <span className="block text-[12px] font-normal mt-1 sm:mt-1.5 leading-snug text-slate-500">
                        {item.subtitle}
                      </span>
                    </div>

                    <div className="shrink-0 self-center">
                      {isSelected ? (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#826bff] text-white">
                          <Check size={13} strokeWidth={3} />
                        </span>
                      ) : (
                        <ArrowRight
                          size={16}
                          className="text-slate-300 group-hover:text-[#826bff] group-hover:translate-x-1 transition-all"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </m.div>
        )}

        {/* ══ FORMULÁRIO: DADOS DA EMPRESA E DESAFIO ══ */}
        {phase === 'form' && (
          <m.form
            ref={formRef}
            key="clubbe-form"
            id="clubbe-solucoes-form"
            custom={direction}
            initial={{ opacity: 0, y: direction > 0 ? 28 : -28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: direction > 0 ? -28 : 28 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSubmit}
            noValidate
            className="py-1"
          >
            {/* Tags row matching Diagnostico Typeform pattern */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-3 sm:mb-3.5 pr-10 sm:pr-14">
              <span className="inline-flex items-center px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full border border-[#b1a6ec]/70 bg-[#826bff]/10 text-[#5f48e0] text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] leading-tight">
                Ecossistema CLUBBE
              </span>

              {fields.interest && (
                <span className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full border border-slate-200/80 bg-slate-100 text-slate-700 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] leading-tight">
                  <CheckCircle2
                    size={14}
                    strokeWidth={2.25}
                    className="shrink-0 text-[#826bff]"
                  />
                  <span className="min-w-0 break-words">{fields.interest}</span>
                </span>
              )}

              <span className="inline-flex items-center px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full border border-slate-200/80 bg-slate-100/80 text-slate-600 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] leading-tight">
                Etapa final
              </span>
            </div>

            <h2
              id="clubbe-modal-title"
              className="text-[1.45rem] sm:text-3xl lg:text-[2.25rem] font-bold tracking-tight leading-[1.15] text-[#07111F]"
            >
              Conheça as soluções do CLUBBE
            </h2>

            <p className="text-[13.5px] sm:text-[15px] font-normal mt-1.5 sm:mt-2 mb-6 sm:mb-9 text-slate-500">
              Preencha seus dados para que nossa equipe apresente as soluções ideais para o seu negócio.
            </p>

            {submitState === 'error' && submitError && (
              <div
                role="alert"
                className="mb-7 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/80 px-4 py-3.5 text-red-700"
              >
                <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-500" />
                <div className="text-sm leading-snug">
                  <p className="font-semibold">Não foi possível enviar sua solicitação</p>
                  <p className="mt-0.5 text-red-600">{submitError}</p>
                </div>
              </div>
            )}

            {rdStatus === 'error' && submitState !== 'error' && (
              <div className="mb-7 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs sm:text-sm text-amber-800">
                <span>
                  Instabilidade ao conectar com o serviço de envio. Tente reconectar antes de enviar.
                </span>
                <button
                  type="button"
                  onClick={() => void clubbeGhostRef.current?.retryLoad()}
                  className="shrink-0 font-bold underline cursor-pointer"
                >
                  Reconectar
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-10 gap-y-6 sm:gap-y-8">
              <MinimalField
                id="clubbe-name"
                label="Nome*"
                error={errors.name}
                accentFocusClass="group-focus-within:text-[#5f48e0]"
              >
                <input
                  ref={nameInputRef}
                  id="clubbe-name"
                  name="name"
                  type="text"
                  placeholder="Digite seu nome completo"
                  autoComplete="name"
                  disabled={submitState === 'submitting'}
                  value={fields.name}
                  onChange={handleInputChange}
                  aria-invalid={Boolean(errors.name)}
                  className={underlineClass(errors.name)}
                />
              </MinimalField>

              <MinimalField
                id="clubbe-phone"
                label="Telefone*"
                error={errors.phone}
                accentFocusClass="group-focus-within:text-[#5f48e0]"
              >
                <input
                  id="clubbe-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="(11) 99999-9999"
                  autoComplete="tel"
                  disabled={submitState === 'submitting'}
                  value={fields.phone}
                  onChange={handleInputChange}
                  aria-invalid={Boolean(errors.phone)}
                  className={underlineClass(errors.phone)}
                />
              </MinimalField>

              <MinimalField
                id="clubbe-email"
                label="Email*"
                error={errors.email}
                accentFocusClass="group-focus-within:text-[#5f48e0]"
              >
                <input
                  id="clubbe-email"
                  name="email"
                  type="email"
                  placeholder="nome@suaempresa.com.br"
                  autoComplete="email"
                  disabled={submitState === 'submitting'}
                  value={fields.email}
                  onChange={handleInputChange}
                  aria-invalid={Boolean(errors.email)}
                  className={underlineClass(errors.email)}
                />
              </MinimalField>

              <MinimalField
                id="clubbe-company"
                label="Empresa*"
                error={errors.company}
                accentFocusClass="group-focus-within:text-[#5f48e0]"
              >
                <input
                  id="clubbe-company"
                  name="company"
                  type="text"
                  placeholder="Nome da sua empresa"
                  autoComplete="organization"
                  disabled={submitState === 'submitting'}
                  value={fields.company}
                  onChange={handleInputChange}
                  aria-invalid={Boolean(errors.company)}
                  className={underlineClass(errors.company)}
                />
              </MinimalField>

              <div className="relative">
                <MinimalField
                  id="clubbe-city"
                  label="Cidade*"
                  error={errors.city}
                  accentFocusClass="group-focus-within:text-[#5f48e0]"
                >
                  <input
                    id="clubbe-city"
                    name="city"
                    type="text"
                    placeholder="Ex: São Paulo"
                    autoComplete="address-level2"
                    disabled={submitState === 'submitting'}
                    value={fields.city}
                    onChange={handleInputChange}
                    onFocus={() => setShowCityDropdown(true)}
                    onBlur={() => {
                      window.setTimeout(() => setShowCityDropdown(false), 160);
                    }}
                    aria-invalid={Boolean(errors.city)}
                    className={underlineClass(errors.city)}
                  />
                </MinimalField>

                {showCityDropdown && visibleCitySuggestions.length > 0 && (
                  <ul
                    role="listbox"
                    aria-label="Sugestões de cidades"
                    className="absolute left-0 right-0 top-full mt-2 z-30 rounded-2xl border border-slate-200 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.12)] max-h-52 overflow-y-auto py-1.5"
                  >
                    {visibleCitySuggestions.map((city) => (
                      <li key={`${city.id}-${city.name}-${city.state}`}>
                        <button
                          type="button"
                          onMouseDown={(ev) => {
                            ev.preventDefault();
                            handlePickCitySuggestion(city);
                          }}
                          className="group w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-[#826bff] hover:text-white flex items-center gap-2.5 transition-colors cursor-pointer"
                        >
                          <MapPin
                            size={14}
                            className="text-[#826bff] group-hover:text-white shrink-0 transition-colors"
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

              <MinimalField
                id="clubbe-challenge"
                label="Principal desafio hoje*"
                error={errors.challenge}
                accentFocusClass="group-focus-within:text-[#5f48e0]"
              >
                <input
                  id="clubbe-challenge"
                  name="challenge"
                  type="text"
                  placeholder="Ex: Redução de custos, impostos ou gestão"
                  disabled={submitState === 'submitting'}
                  value={fields.challenge}
                  onChange={handleInputChange}
                  aria-invalid={Boolean(errors.challenge)}
                  className={underlineClass(errors.challenge)}
                />
              </MinimalField>
            </div>

            <div className="mt-8 sm:mt-10 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <button
                type="button"
                disabled={submitState === 'submitting'}
                onClick={() => {
                  setDirection(-1);
                  setSubmitError('');
                  setSubmitState('idle');
                  setPhase('preform');
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 text-sm font-medium text-slate-500 hover:text-[#07111F] transition-colors cursor-pointer py-2 disabled:opacity-50"
              >
                <ArrowLeft size={15} />
                Alterar interesse
              </button>

              <div className="flex items-center gap-4 w-full sm:w-auto">
                <button
                  type="submit"
                  disabled={submitState === 'submitting'}
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 sm:gap-2.5 px-5 sm:px-8 py-4 rounded-full bg-[#826bff] text-white font-semibold text-[14.5px] sm:text-[15px] whitespace-nowrap hover:bg-[#6f55f7] shadow-[0_10px_30px_rgba(130,107,255,0.28)] hover:shadow-[0_14px_34px_rgba(130,107,255,0.36)] transition-all cursor-pointer disabled:opacity-75 disabled:cursor-wait"
                >
                  {submitState === 'submitting' ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Enviando solicitação...
                    </>
                  ) : (
                    <>
                      <span>Conhecer Soluções</span>
                      <ArrowRight
                        size={18}
                        className="shrink-0 group-hover:translate-x-0.5 transition-transform"
                      />
                    </>
                  )}
                </button>

                <span className="hidden lg:inline-flex items-center gap-1.5 text-xs text-slate-400">
                  pressione <strong className="font-semibold text-slate-600">Enter</strong>
                  <CornerDownLeft size={12} />
                </span>
              </div>
            </div>
          </m.form>
        )}

        {/* ══ TELA DE SUCESSO ══ */}
        {phase === 'success' && (
          <m.div
            key="clubbe-success"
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
              className="mx-auto mb-5 sm:mb-6 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 shadow-[0_12px_30px_rgba(16,185,129,0.16)]"
            >
              <CheckCircle2 size={32} className="text-emerald-600" />
            </m.div>

            <span className="inline-block text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] mb-2.5 sm:mb-3 text-emerald-600">
              Solicitação recebida
            </span>

            <h2
              id="clubbe-modal-title"
              className="text-2xl sm:text-4xl font-bold tracking-tight mb-3 sm:mb-4 text-[#07111F]"
            >
              {firstName
                ? `Recebemos seus dados, ${firstName}!`
                : 'Solicitação enviada com sucesso!'}
            </h2>

            <p className="text-[15px] sm:text-lg leading-relaxed max-w-xl mx-auto mb-7 sm:mb-10 text-slate-500">
              Nossa equipe do <strong className="font-semibold text-[#07111F]">CLUBBE</strong> já
              recebeu seu interesse em{' '}
              <strong className="font-semibold text-[#07111F]">{fields.interest}</strong> e
              entrará em contato em breve para apresentar as melhores soluções para{' '}
              <strong className="font-semibold text-[#07111F]">{fields.company}</strong>.
            </p>

            <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto inline-flex items-center justify-center sm:min-w-[200px] px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-semibold text-[15px] whitespace-nowrap bg-[#07111F] text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Voltar ao site
              </button>

              <a
                href={whatsappUrl('clubbe')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 sm:min-w-[230px] px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-[#826bff] text-white font-semibold text-[15px] whitespace-nowrap hover:bg-[#6f55f7] shadow-[0_10px_30px_rgba(130,107,255,0.28)] hover:shadow-[0_14px_34px_rgba(130,107,255,0.36)] transition-all cursor-pointer"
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
