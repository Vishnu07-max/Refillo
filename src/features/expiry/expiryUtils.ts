import type { ProductItem } from '../../types';

export type ExpiryBucket = 'expired' | '7days' | '30days' | 'safe' | 'none';

export interface ExpiryEntry {
  product: ProductItem;
  bucket: Exclude<ExpiryBucket, 'safe' | 'none'>;
  daysLeft: number; // negative if already expired, 0 if today
  localDate: Date;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Parses a YYYY-MM-DD string as a LOCAL calendar date (no UTC shift bugs).
 * Returns null for missing or invalid strings.
 */
export function parseLocalDate(dateStr?: string): Date | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function getTodayLocal(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getExpiryInfo(expiryDate?: string): { bucket: ExpiryBucket; daysLeft: number | null; localDate: Date | null } {
  const parsed = parseLocalDate(expiryDate);
  if (!parsed) {
    return { bucket: 'none', daysLeft: null, localDate: null };
  }
  const today = getTodayLocal();
  const daysLeft = Math.round((parsed.getTime() - today.getTime()) / MS_PER_DAY);

  if (daysLeft < 0) return { bucket: 'expired', daysLeft, localDate: parsed };
  if (daysLeft <= 7) return { bucket: '7days', daysLeft, localDate: parsed };
  if (daysLeft <= 30) return { bucket: '30days', daysLeft, localDate: parsed };
  return { bucket: 'safe', daysLeft, localDate: parsed };
}

export function buildExpiryAlertList(products: ProductItem[]): ExpiryEntry[] {
  const entries: ExpiryEntry[] = [];
  for (const product of products) {
    if (product.stock <= 0) continue; // Skip finished items with zero stock
    const { bucket, daysLeft, localDate } = getExpiryInfo(product.expiryDate);
    if (
      (bucket === 'expired' || bucket === '7days' || bucket === '30days') &&
      daysLeft !== null &&
      localDate !== null
    ) {
      entries.push({ product, bucket, daysLeft, localDate });
    }
  }
  return entries.sort((a, b) => a.daysLeft - b.daysLeft);
}
