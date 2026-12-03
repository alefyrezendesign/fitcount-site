export interface DiagnosticoFormFields {
  name: string;
  email: string;
  mobilePhone: string;
  city: string;
  uf: string;
  segment: string;
  role: string;
  painPoint: string;
  source: string;
}

export interface CitySelection {
  id: number;
  name: string;
  state: string;
}

export const INITIAL_DIAGNOSTICO_FIELDS: DiagnosticoFormFields = {
  name: '',
  email: '',
  mobilePhone: '',
  city: '',
  uf: '',
  segment: '',
  role: '',
  painPoint: '',
  source: '',
};

export interface SegmentOption {
  value: string;
  label: string;
  subtitle: string;
  iconName:
    | 'Dumbbell'
    | 'Flame'
    | 'HeartPulse'
    | 'Swords'
    | 'Trophy'
    | 'Building2'
    | 'LayoutGrid';
}

export const SEGMENTOS_NEGOCIO: readonly SegmentOption[] = [
  {
    value: 'Academia',
    label: 'Academia',
    subtitle: 'Musculação e fitness tradicional',
    iconName: 'Dumbbell',
  },
  {
    value: 'Cross Training',
    label: 'Cross Training',
    subtitle: 'Boxes e treinos de alta intensidade',
    iconName: 'Flame',
  },
  {
    value: 'Studio de Pilates',
    label: 'Studio de Pilates',
    subtitle: 'Atendimento personalizado e estúdios',
    iconName: 'HeartPulse',
  },
  {
    value: 'Academia de lutas e artes marciais',
    label: 'Academia de lutas e artes marciais',
    subtitle: 'Jiu-jitsu, muay thai, boxe e afins',
    iconName: 'Swords',
  },
  {
    value: 'Centro de treinamento esportivo',
    label: 'Centro de treinamento esportivo',
    subtitle: 'Performance, funcional e modalidades',
    iconName: 'Trophy',
  },
  {
    value: 'Redes e franquias fitness',
    label: 'Redes e franquias fitness',
    subtitle: 'Operações multiunidades em expansão',
    iconName: 'Building2',
  },
  {
    value: 'Outros negócios fitness',
    label: 'Outros negócios fitness',
    subtitle: 'Assessorias, natação, dança e outros',
    iconName: 'LayoutGrid',
  },
] as const;

export const ESTADOS_UF = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const;

export const CARGOS_EMPRESA = [
  'Proprietário(a) / Sócio(a)',
  'Diretor(a) / CEO',
  'Franqueado(a)',
  'Gerente Geral / Administrativo',
  'Gerente Financeiro / Contábil',
  'Coordenador(a) Técnico(a)',
  'Personal Trainer / Profissional de Educação Física',
  'Outros',
] as const;

export const DIFICULDADES_CONTABEIS = [
  'Alto pagamento de impostos',
  'Falta de organização financeira',
  'Não sei se estou pagando tributos corretamente',
  'Falta de tempo para cuidar dessa parte',
  'Dificuldade em controlar o fluxo de caixa',
  'Problemas com folha de pagamento e encargos trabalhistas',
  'Não sei se minha empresa está no regime tributário ideal',
] as const;

export const FONTES_ORIGEM = [
  'Google (Pesquisa)',
  'Instagram',
  'LinkedIn',
  'Indicação',
  'Eventos e feiras do mercado fitness',
  'Outros',
] as const;

export function maskBrazilianPhone(value: string): string {
  let rawDigits = value.replace(/\D/g, '');
  if (rawDigits.length > 11 && rawDigits.startsWith('55')) {
    rawDigits = rawDigits.slice(2);
  }
  const digits = rawDigits.slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function extractDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Formats a Brazilian phone number into the international format expected by
 * RD Station's `INTERNATIONAL_MASK` validator (+55 (XX) XXXXX-XXXX).
 */
export function formatRdInternationalPhone(value: string): string {
  const digits = extractDigits(value).replace(/^55(?=\d{10,11}$)/, '').slice(0, 11);
  if (!digits) return '';
  if (digits.length <= 2) return `+55 (${digits}`;
  if (digits.length <= 6) return `+55 (${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `+55 (${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `+55 (${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}
