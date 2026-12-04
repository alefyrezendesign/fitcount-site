import type { CitySelection } from './rdStationDiagnosticoConfig';

export const RD_SCRIPT_SRC =
  'https://d335luupugsy2.cloudfront.net/js/rdstation-forms/stable/rdstation-forms.min.js';
export const RD_CIDADES_API = 'https://cidades.rdstation.com.br/api/cidades/';

export interface JQuerySelection {
  data: (key: string, value?: unknown) => unknown;
  trigger: (event: string) => unknown;
  select2?: (method: string, data?: unknown) => unknown;
}

export type JQueryFn = (el: Element | string) => JQuerySelection;

export interface RDStationFormsInstance {
  createForm: () => void;
}

export interface RDStationFormsConstructor {
  new (formId: string, token: string): RDStationFormsInstance;
}

declare global {
  interface Window {
    RDStationForms?: RDStationFormsConstructor;
    jQuery?: JQueryFn;
  }
}

let scriptLoadPromise: Promise<void> | null = null;
let formInitializationQueue: Promise<void> = Promise.resolve();

/**
 * RD Station injects its own jQuery/Select2 dependencies while creating a form.
 * Creating two forms at the same time can make those global scripts race.
 */
export function enqueueRdFormInitialization<T>(task: () => Promise<T>): Promise<T> {
  const result = formInitializationQueue.then(task, task);
  formInitializationQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

/**
 * Loads the official RD Station Forms script once across all mounted ghost forms.
 */
export function loadRdStationScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Ambiente sem DOM disponível.'));
  }

  if (window.RDStationForms) {
    return Promise.resolve();
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RD_SCRIPT_SRC}"]`,
    );

    if (existing) {
      if (window.RDStationForms) {
        resolve();
        return;
      }
      const onLoad = () => resolve();
      const onError = () => {
        scriptLoadPromise = null;
        reject(new Error('Falha ao carregar o script do RD Station.'));
      };
      existing.addEventListener('load', onLoad, { once: true });
      existing.addEventListener('error', onError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = RD_SCRIPT_SRC;
    script.async = true;
    script.onload = () => {
      if (window.RDStationForms) {
        resolve();
      } else {
        scriptLoadPromise = null;
        reject(new Error('RDStationForms não foi inicializado após carregar o script.'));
      }
    };
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error('Não foi possível carregar o formulário do RD Station.'));
    };

    document.body.appendChild(script);
  });

  return scriptLoadPromise;
}

export function setNativeInputValue(
  el: HTMLInputElement | null,
  value: string,
  triggerChange = true,
) {
  if (!el) return;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  if (setter) {
    setter.call(el, value);
  } else {
    el.value = value;
  }
  el.dispatchEvent(new Event('input', { bubbles: true }));
  if (triggerChange) {
    el.dispatchEvent(new Event('change', { bubbles: true }));
    if (typeof window.jQuery === 'function') {
      try {
        window.jQuery(el).trigger('change');
      } catch {
        // Ignore jQuery trigger errors while form initializes
      }
    }
  }
}

export function setNativeSelectValue(el: HTMLSelectElement | null, value: string) {
  if (!el) return;
  const optionExists = Array.from(el.options).some((opt) => opt.value === value);
  const targetValue = optionExists ? value : '';
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
  if (setter) {
    setter.call(el, targetValue);
  } else {
    el.value = targetValue;
  }
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  if (typeof window.jQuery === 'function') {
    try {
      window.jQuery(el).trigger('change');
    } catch {
      // Ignore jQuery trigger errors
    }
  }
}

export function syncCitySelect2(
  cityInput: HTMLInputElement | null,
  cityName: string,
  uf: string,
  citySelection?: CitySelection | null,
) {
  if (!cityInput) return;
  const trimmed = cityName.trim();
  if (!trimmed) {
    setNativeInputValue(cityInput, '');
    if (typeof window.jQuery === 'function') {
      try {
        const $city = window.jQuery(cityInput);
        if ($city.data('select2') && typeof $city.select2 === 'function') {
          $city.select2('data', null);
        }
      } catch {
        // Ignore
      }
    }
    return;
  }

  const cityObj: CitySelection =
    citySelection && citySelection.name.toLowerCase() === trimmed.toLowerCase()
      ? citySelection
      : { id: 0, name: trimmed, state: uf };

  const valueToSet = cityObj.id ? String(cityObj.id) : cityObj.name;
  setNativeInputValue(cityInput, valueToSet, false);

  if (typeof window.jQuery === 'function') {
    try {
      const $city = window.jQuery(cityInput);
      if ($city.data('select2') && typeof $city.select2 === 'function') {
        $city.select2('data', cityObj);
      }
    } catch {
      // Ignore if select2 hasn't finished binding yet
    }
  }
}

export async function resolveCityFromRdApi(
  city: string,
  uf = '',
): Promise<CitySelection | null> {
  const trimmed = city.trim();
  if (!trimmed) return null;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 2500);

  try {
    const params = new URLSearchParams({ term: trimmed });
    if (uf) params.set('state_acronym', uf);

    const response = await fetch(`${RD_CIDADES_API}?${params.toString()}`, {
      signal: controller.signal,
    });
    if (!response.ok) return null;

    const json = (await response.json()) as { cities?: CitySelection[] };
    const cities = json.cities ?? [];
    if (!cities.length) return null;

    const normalizedTarget = trimmed
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

    const exact = cities.find((item) => {
      const normItem = item.name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return normItem === normalizedTarget && (!uf || item.state === uf);
    });

    return exact ?? cities[0];
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}

/**
 * Triggers RD Station's native form click and intercepts its XHR response cleanly.
 */
export function executeRdGhostSubmit(
  form: HTMLFormElement,
  submitButton: HTMLButtonElement,
  thankYouInput: HTMLInputElement | null,
): Promise<void> {
  if (thankYouInput) {
    thankYouInput.value = '';
  }

  const originalAlert = window.alert;
  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;
  let capturedAlert: string | null = null;

  return new Promise<void>((resolve, reject) => {
    let settled = false;
    let conversionXhrStarted = false;
    const formAction = form.getAttribute('action') || 'rdstation.com';

    const cleanup = () => {
      window.alert = originalAlert;
      XMLHttpRequest.prototype.open = origOpen;
      XMLHttpRequest.prototype.send = origSend;
      window.clearTimeout(overallTimeout);
      window.clearTimeout(validationFallbackTimeout);
      submitObserver.disconnect();
    };

    const finishSuccess = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };

    const finishError = (message: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(message));
    };

    window.alert = (msg?: unknown) => {
      capturedAlert = typeof msg === 'string' ? msg : String(msg ?? '');
    };

    const overallTimeout = window.setTimeout(() => {
      finishError(
        'Tempo limite atingido ao aguardar confirmação do RD Station. Verifique sua conexão e tente novamente.',
      );
    }, 20000);

    const checkValidationFailure = () => {
      if (conversionXhrStarted || settled) return;
      const errorLabels = Array.from(form.querySelectorAll<HTMLElement>('label.error'))
        .map((node) => node.textContent?.trim())
        .filter((text): text is string => Boolean(text));

      if (errorLabels.length > 0 && !submitButton.disabled) {
        finishError(`Verifique os campos preenchidos (${errorLabels[0]}).`);
      }
    };

    const validationFallbackTimeout = window.setTimeout(() => {
      if (!conversionXhrStarted && !settled) {
        checkValidationFailure();
        if (!settled) {
          finishError(
            capturedAlert ||
              'Não foi possível iniciar o envio para o RD Station. Revise os dados e tente novamente.',
          );
        }
      }
    }, 5000);

    const submitObserver = new MutationObserver(() => {
      if (!conversionXhrStarted && !submitButton.disabled) {
        window.setTimeout(checkValidationFailure, 50);
      }
    });

    submitObserver.observe(submitButton, {
      attributes: true,
      attributeFilter: ['disabled', 'class'],
    });
    submitObserver.observe(form, {
      childList: true,
      subtree: true,
    });

    const xhrUrlMap = new WeakMap<XMLHttpRequest, string>();

    XMLHttpRequest.prototype.open = function (
      method: string,
      url: string | URL,
      async?: boolean,
      username?: string | null,
      password?: string | null,
    ) {
      xhrUrlMap.set(this, String(url));
      return origOpen.call(
        this,
        method,
        url as string,
        async ?? true,
        username ?? null,
        password ?? null,
      );
    };

    XMLHttpRequest.prototype.send = function (
      body?: Document | XMLHttpRequestBodyInit | null,
    ) {
      const targetUrl = xhrUrlMap.get(this) || '';
      const isRdConversion =
        targetUrl.includes('rdstation.com') ||
        (formAction && targetUrl.includes(formAction));

      if (isRdConversion) {
        conversionXhrStarted = true;
        window.clearTimeout(validationFallbackTimeout);

        this.addEventListener('load', () => {
          if (this.status >= 200 && this.status < 300) {
            try {
              const parsed = this.responseText
                ? (JSON.parse(this.responseText) as {
                    errors?: Array<{ error_message?: string }>;
                  })
                : null;
              if (parsed?.errors && parsed.errors.length > 0) {
                finishError(
                  parsed.errors[0]?.error_message ||
                    'O RD Station recusou os dados informados. Revise os campos e tente novamente.',
                );
                return;
              }
            } catch {
              // Non-JSON 200 response still counts as HTTP 200 OK
            }
            finishSuccess();
          } else if (this.status === 422) {
            let msg =
              capturedAlert ||
              'Não foi possível validar seus dados no RD Station. Verifique especialmente o e-mail informado.';
            try {
              const parsed = JSON.parse(this.responseText) as {
                errors?: Array<{ error_type?: string }>;
              };
              if (parsed?.errors?.[0]?.error_type === 'CORPORATE_EMAIL_ONLY') {
                msg = 'Por favor, informe um e-mail corporativo válido.';
              }
            } catch {
              // Keep fallback message
            }
            finishError(msg);
          } else {
            finishError(
              `Erro ao enviar solicitação (código ${this.status || 'de rede'}). Tente novamente.`,
            );
          }
        });

        this.addEventListener('error', () => {
          finishError(
            'Falha de conexão ao enviar para o RD Station. Verifique sua internet e tente novamente.',
          );
        });

        this.addEventListener('abort', () => {
          finishError('O envio foi cancelado antes de concluir. Tente novamente.');
        });

        this.addEventListener('timeout', () => {
          finishError('A requisição expirou ao conectar com o RD Station. Tente novamente.');
        });
      }

      return origSend.call(this, body);
    };

    submitButton.click();
  });
}
