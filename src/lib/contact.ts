/** Link builders for the contact actions. Pure functions, so they are easy to test. */
export const EMAIL_SUBJECT = 'Regarding Your Portfolio – Professional Opportunity';
export const EMAIL_BODY = [
  'Hi Maroof,',
  '',
  'I came across your portfolio and would like to discuss a potential opportunity with you.',
  '',
  'Please let me know when you would be available to connect.',
  '',
  'Regards,',
].join('\n');

export const WHATSAPP_MESSAGE = [
  'Assalamu Alaikum Maroof,',
  '',
  'I reviewed your portfolio and would like to connect with you regarding a professional opportunity.',
  '',
  "Please let me know when you're available.",
  '',
  'Thank you.',
].join('\n');

// mailto: bodies use CRLF line breaks (RFC 6068); everything is percent-encoded as UTF-8 (the en dash included).
export const mailtoHref = (email: string) =>
  `mailto:${email}?subject=${encodeURIComponent(EMAIL_SUBJECT)}&body=${encodeURIComponent(EMAIL_BODY.replace(/\n/g, '\r\n'))}`;

/** Official click-to-chat format: https://wa.me/<number>?text=<message>. Digits only, with country code, no + or spaces. */
export const normalizeWhatsAppNumber = (raw: string | null | undefined): string | null => {
  const digits = (raw ?? '').replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
};

export const whatsappHref = (number: string) => `https://wa.me/${number}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
