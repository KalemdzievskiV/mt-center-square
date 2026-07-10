/**
 * `tel:` target for a phone number typed by the owner.
 *
 * Everything but digits and a leading `+` is stripped, so the stored number can
 * stay human-formatted ("+389 70 383 856") while the link stays dialable.
 */
export function telHref(phone: string): string {
  const cleaned = phone.trim().replace(/(?!^\+)[^\d]/g, "");
  return `tel:${cleaned}`;
}
