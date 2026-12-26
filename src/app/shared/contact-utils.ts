export const WHATSAPP_NUMBER = '919600089904';

/** Strip a pasted +91 / 91 / 0 prefix before truncating to the 10-digit mobile. */
export function normalizeIndianPhone(raw: string): string {
  let digits = (raw ?? '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 10);
}

export function isValidIndianMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(value ?? '');
}

export function whatsAppUrl(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/** Returns false when the browser blocked the popup, so callers can show a fallback link. */
export function openWhatsApp(text: string): boolean {
  const win = window.open(whatsAppUrl(text), '_blank', 'noopener');
  return !!win;
}

/** Parse a searched traveller label into adults/children for estimates. */
export function parseTravellers(label: string | null | undefined): { adults: number; children: number } {
  const text = (label ?? '').trim();
  if (!text) return { adults: 2, children: 0 };
  const adultMatch = text.match(/(\d+)\s*adult/i);
  const childMatch = text.match(/(\d+)\s*child/i);
  if (adultMatch || childMatch) {
    return { adults: Math.max(1, Number(adultMatch?.[1] ?? 2)), children: Number(childMatch?.[1] ?? 0) };
  }
  if (/solo/i.test(text)) return { adults: 1, children: 0 };
  if (/couple/i.test(text)) return { adults: 2, children: 0 };
  const count = text.match(/\((\d+)\)/) ?? text.match(/\b(\d+)\b/);
  if (count) return { adults: Math.min(99, Math.max(1, Number(count[1]))), children: 0 };
  return { adults: 2, children: 0 };
}
