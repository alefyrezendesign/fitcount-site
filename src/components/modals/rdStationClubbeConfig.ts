export interface ClubbeFormFields {
  name: string;
  phone: string;
  email: string;
  company: string;
  city: string;
  challenge: string;
  interest: string;
}

export const INITIAL_CLUBBE_FIELDS: ClubbeFormFields = {
  name: '',
  phone: '',
  email: '',
  company: '',
  city: '',
  challenge: '',
  interest: '',
};

export interface ClubbeInterestOption {
  value: string;
  label: string;
  subtitle: string;
  iconName: 'Rocket' | 'Layers' | 'Eye' | 'Handshake';
}

export const CLUBBE_INTEREST_OPTIONS: readonly ClubbeInterestOption[] = [
  {
    value: 'Quero contratar uma solução',
    label: 'Quero contratar uma solução',
    subtitle: 'Implantação de soluções estratégicas, fiscais e de gestão para escalar sua operação.',
    iconName: 'Rocket',
  },
  {
    value: 'Quero entender melhor o Clubbe',
    label: 'Quero entender melhor o Clubbe',
    subtitle: 'Descubra como funciona o ecossistema completo de benefícios, tecnologia e suporte.',
    iconName: 'Layers',
  },
  {
    value: 'Quero conhecer a Audittar',
    label: 'Quero conhecer a Audittar',
    subtitle: 'Auditoria e análise profunda para identificar gargalos, taxas e impostos pagos a mais.',
    iconName: 'Eye',
  },
  {
    value: 'Quero ser parceiro',
    label: 'Quero ser parceiro',
    subtitle: 'Conecte sua marca ou serviço ao ecossistema CLUBBE e gere negócios em conjunto.',
    iconName: 'Handshake',
  },
] as const;
