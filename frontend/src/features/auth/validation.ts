const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (value: string) => EMAIL.test(value.trim());

/** Philippine mobile number: 09XXXXXXXXX or +639XXXXXXXXX, spaces and dashes allowed. */
export const isPhMobile = (value: string) => /^(\+?63|0)9\d{9}$/.test(value.replace(/[\s-]/g, ''));

/**
 * The 10 digits after +63 of a PH mobile number, as xxx-xxx-xxxx (partial while typing).
 * Accepts what people paste: 0912..., +63 912..., 63912... or 912-345-6789.
 */
export function formatPhLocal(value: string): string {
  const trimmed = value.trim();
  let digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+63') || (digits.startsWith('63') && digits.length > 10)) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)].filter(Boolean).join('-');
}

/** Stored form of a mobile number: "+63 912-345-6789", or '' when empty. */
export const formatPhMobile = (value: string) => {
  const local = formatPhLocal(value);
  return local ? `+63 ${local}` : '';
};
