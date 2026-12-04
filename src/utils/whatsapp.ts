export const WHATSAPP_NUMBER = '551131632700';
export const WHATSAPP_DISPLAY = '(11) 3163-2700';
const CLUBBE_WHATSAPP_NUMBER = '5521997059416';

const messages = {
  general: 'Olá! Vim pelo site da FitCount e gostaria de saber mais sobre a empresa.',
  diagnostic: 'Olá! Vim pelo site da FitCount, solicitei um diagnóstico e gostaria de falar com um especialista.',
  contact: 'Olá! Vim pelo site da FitCount, preenchi o formulário de atendimento e gostaria de falar com um especialista.',
  clubbe: 'Olá! Vim pelo site da FitCount, preenchi o formulário do CLUBBE e gostaria de saber mais sobre ele.',
} as const;

export function whatsappUrl(origin: keyof typeof messages = 'general') {
  const number = origin === 'clubbe' ? CLUBBE_WHATSAPP_NUMBER : WHATSAPP_NUMBER;
  return `https://wa.me/${number}?text=${encodeURIComponent(messages[origin])}`;
}
