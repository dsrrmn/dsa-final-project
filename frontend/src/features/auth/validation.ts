/**
 * A plain address: letters, digits and . _ % + - before the @; dot-separated domain labels
 * (no leading, trailing or doubled dots or hyphens at a label's edge); a letters-only ending of 2+ characters.
 */
const EMAIL = /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]{0,62}[A-Za-z0-9])?@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export const isEmail = (value: string) => {
  const email = value.trim();
  return email.length <= 180 && !email.includes('..') && EMAIL.test(email);
};

/** Strips what is not a digit, or a plus at the very start, so a mobile box can't hold letters or symbols. */
export const cleanMobileInput = (value: string) => {
  const plus = value.trimStart().startsWith('+') ? '+' : '';
  return (plus + value.replace(/[^\d\s-]/g, '')).slice(0, 17);
};

/** Philippine mobile number: 09XXXXXXXXX or +639XXXXXXXXX (what the server accepts), spaces and dashes allowed. */
export const isPhMobile = (value: string) => /^(\+63|0)9\d{9}$/.test(value.replace(/[\s-]/g, ''));
