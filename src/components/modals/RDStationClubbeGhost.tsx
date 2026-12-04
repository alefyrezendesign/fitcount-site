import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  formatRdInternationalPhone,
  type CitySelection,
} from './rdStationDiagnosticoConfig';
import type { ClubbeFormFields } from './rdStationClubbeConfig';
import {
  enqueueRdFormInitialization,
  executeRdGhostSubmit,
  loadRdStationScript,
  resolveCityFromRdApi,
  setNativeInputValue,
  syncCitySelect2,
} from './rdStationHelpers';

const RD_CLUBBE_CONTAINER_ID = 'fitcount-site-clubbe-b646c56f044cfa81a873';

export interface RDStationClubbeGhostRef {
  isReady: () => boolean;
  syncFields: (fields: ClubbeFormFields, citySelection?: CitySelection | null) => void;
  submit: (fields: ClubbeFormFields, citySelection?: CitySelection | null) => Promise<void>;
  retryLoad: () => Promise<boolean>;
}

interface Props {
  onStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
}

function getElements(container: HTMLElement | null) {
  if (!container) return null;
  const form = container.querySelector<HTMLFormElement>('.rd-form form, form');
  if (!form) return null;

  const submitButton = form.querySelector<HTMLButtonElement>(
    '#rd-button-lm0jc0y0, .bricks-form__submit .rd-button, .bricks-form__submit button, button.rd-button, button[type="submit"]',
  );

  const cityInput = form.querySelector<HTMLInputElement>(
    '[name="city_id"], #rd-text_field-mx7xnacn',
  );

  return {
    form,
    submitButton,
    nameInput: form.querySelector<HTMLInputElement>('[name="name"], #rd-text_field-mx7xnacj'),
    phoneInput: form.querySelector<HTMLInputElement>(
      '[name="personal_phone"], #rd-phone_field-mx7xnack',
    ),
    emailInput: form.querySelector<HTMLInputElement>('[name="email"], #rd-email_field-mx7xnacl'),
    companyInput: form.querySelector<HTMLInputElement>(
      '[name="company"], #rd-text_field-mx7xnacm',
    ),
    cityInput,
    challengeInput: form.querySelector<HTMLInputElement>(
      '[name="cf_qual_e_o_principal_desafio_da_sua_empresa_hoje"], #rd-text_field-mx7xnaco',
    ),
    interestRadios: Array.from(
      form.querySelectorAll<HTMLInputElement>(
        'input[type="radio"][name="cf_o_que_voce_busca_hoje_rx_solucoes"]',
      ),
    ),
    thankYouInput: form.querySelector<HTMLInputElement>('input[name="thankyou_message"]'),
  };
}

function isFormHydrated(container: HTMLElement | null): boolean {
  const els = getElements(container);
  if (!els || !els.submitButton || !els.cityInput) return false;
  return Boolean(container?.querySelector('.select2-container'));
}

/**
 * Invisible official RD Station form (`fitcount-site-clubbe-b646c56f044cfa81a873`)
 * kept off-screen so ClubbeFormFlow stays decoupled from RD visual markup.
 */
export const RDStationClubbeGhost = forwardRef<RDStationClubbeGhostRef, Props>(
  ({ onStatusChange }, ref) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const initializingRef = useRef(false);
    const submittingRef = useRef(false);
    const [ready, setReady] = useState(false);

    const updateStatus = useCallback(
      (next: 'loading' | 'ready' | 'error') => {
        setReady(next === 'ready');
        onStatusChange?.(next);
      },
      [onStatusChange],
    );

    const initializeForm = useCallback(async (): Promise<boolean> => {
      const container = containerRef.current;
      if (!container) return false;

      if (isFormHydrated(container)) {
        updateStatus('ready');
        return true;
      }

      if (initializingRef.current) {
        return false;
      }

      initializingRef.current = true;
      updateStatus('loading');

      try {
        await loadRdStationScript();

        const hydrated = await enqueueRdFormInitialization(async () => {
          if (isFormHydrated(container)) return true;

          if (!container.dataset.rdInitialized && !container.querySelector('form')) {
            container.dataset.rdInitialized = 'true';
            if (window.RDStationForms) {
              new window.RDStationForms(RD_CLUBBE_CONTAINER_ID, 'null').createForm();
            }
          }

          return new Promise<boolean>((resolve) => {
            if (isFormHydrated(container)) {
              resolve(true);
              return;
            }

            let settled = false;
            const finish = (ok: boolean) => {
              if (settled) return;
              settled = true;
              observer.disconnect();
              window.clearInterval(pollId);
              window.clearTimeout(timeoutId);
              resolve(ok);
            };

            const check = () => {
              if (isFormHydrated(container)) finish(true);
            };

            const observer = new MutationObserver(check);
            observer.observe(container, { childList: true, subtree: true });

            const pollId = window.setInterval(check, 150);
            const timeoutId = window.setTimeout(() => finish(isFormHydrated(container)), 15000);
          });
        });

        updateStatus(hydrated ? 'ready' : 'error');
        if (!hydrated) {
          delete container.dataset.rdInitialized;
        }
        return hydrated;
      } catch (err) {
        console.error('[RD Clubbe Ghost Init Error]', err);
        delete container.dataset.rdInitialized;
        updateStatus('error');
        return false;
      } finally {
        initializingRef.current = false;
      }
    }, [updateStatus]);

    useEffect(() => {
      if (wrapperRef.current) {
        wrapperRef.current.setAttribute('inert', '');
      }
      void initializeForm();
    }, [initializeForm]);

    const syncFields = useCallback(
      (fields: ClubbeFormFields, citySelection?: CitySelection | null) => {
        const els = getElements(containerRef.current);
        if (!els) return;

        setNativeInputValue(els.nameInput, fields.name.trim());
        setNativeInputValue(els.emailInput, fields.email.trim());
        setNativeInputValue(els.companyInput, fields.company.trim());
        setNativeInputValue(els.challengeInput, fields.challenge.trim());

        if (els.phoneInput) {
          els.phoneInput.dataset.country = 'BR';
          els.phoneInput.dataset.lastCountryCode = '55';
          const formattedPhone = formatRdInternationalPhone(fields.phone);
          setNativeInputValue(els.phoneInput, formattedPhone, false);
          els.phoneInput.dispatchEvent(new Event('change', { bubbles: true }));
          if (formattedPhone.length >= 18 && els.phoneInput.value.length < 18) {
            setNativeInputValue(els.phoneInput, formattedPhone, false);
          }
        }

        syncCitySelect2(
          els.cityInput,
          fields.city,
          citySelection?.state ?? '',
          citySelection,
        );

        els.interestRadios.forEach((radio) => {
          const matched = radio.value === fields.interest;
          if (radio.checked !== matched) {
            radio.checked = matched;
            radio.dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
      },
      [],
    );

    const submit = useCallback(
      async (fields: ClubbeFormFields, citySelection?: CitySelection | null) => {
        if (submittingRef.current) {
          throw new Error('Envio já está em andamento.');
        }

        const container = containerRef.current;
        if (!isFormHydrated(container)) {
          const ok = await initializeForm();
          if (!ok || !isFormHydrated(container)) {
            throw new Error(
              'O formulário oficial do RD Station ainda está carregando ou indisponível no momento. Tente novamente em alguns segundos.',
            );
          }
        }

        const els = getElements(container);
        if (!els || !els.submitButton) {
          throw new Error('Não foi possível localizar o formulário de envio do RD Station.');
        }

        submittingRef.current = true;

        let resolvedCity = citySelection ?? null;
        if (
          !resolvedCity ||
          resolvedCity.name.toLowerCase() !== fields.city.trim().toLowerCase()
        ) {
          resolvedCity = await resolveCityFromRdApi(fields.city);
        }

        syncFields(fields, resolvedCity);

        try {
          await executeRdGhostSubmit(els.form, els.submitButton, els.thankYouInput);
        } finally {
          submittingRef.current = false;
        }
      },
      [initializeForm, syncFields],
    );

    useImperativeHandle(
      ref,
      () => ({
        isReady: () => ready && isFormHydrated(containerRef.current),
        syncFields,
        submit,
        retryLoad: initializeForm,
      }),
      [ready, syncFields, submit, initializeForm],
    );

    return (
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="fixed -left-[10000px] -top-[10000px] w-[600px] h-[600px] overflow-hidden opacity-0 pointer-events-none select-none"
      >
        <div ref={containerRef} role="main" id={RD_CLUBBE_CONTAINER_ID} />
      </div>
    );
  },
);

RDStationClubbeGhost.displayName = 'RDStationClubbeGhost';
