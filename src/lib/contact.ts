/** Phone-number helpers shared by the customer and supplier files. */

/** Digits only, so +212 661-234 567 and 0661234567 compare equal. */
function digits(value: string | undefined): string {
  return (value ?? "").replace(/\D/g, "");
}

/**
 * True when two numbers are the same line.
 *
 * Moroccan numbers get written +212 6…, 00212 6… and 06… for the same
 * phone, so the last nine digits — the subscriber part — are what count.
 */
export function samePhone(a: string | undefined, b: string | undefined): boolean {
  const left = digits(a);
  const right = digits(b);
  if (left.length < 9 || right.length < 9) return false;
  return left.slice(-9) === right.slice(-9);
}

/** wa.me link for a number, in the international form WhatsApp expects. */
export function waLink(phone: string, message?: string): string {
  let number = digits(phone);
  if (number.startsWith("00")) number = number.slice(2);
  // A local 0XXXXXXXXX becomes 212XXXXXXXXX.
  if (number.length === 10 && number.startsWith("0")) number = `212${number.slice(1)}`;

  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
