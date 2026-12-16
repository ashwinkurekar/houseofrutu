import { CategorySlug } from '@/src/types/store';

export const SKU_COLLECTION_CODES = [
  { code: 'FS', label: 'FS — Farshi Suit', defaultCategory: 'kurtis' as CategorySlug },
  { code: 'WS', label: 'WS — Workwear Saree', defaultCategory: 'dresses' as CategorySlug },
  { code: 'CS', label: 'CS — Cotton Saree', defaultCategory: 'dresses' as CategorySlug },
  { code: 'KF', label: 'KF — Kurtis / Fusion', defaultCategory: 'kurtis' as CategorySlug },
  { code: 'DR', label: 'DR — Dress', defaultCategory: 'dresses' as CategorySlug },
  { code: 'CO', label: 'CO — Co-ord Set', defaultCategory: 'co-ord-sets' as CategorySlug },
  { code: 'TP', label: 'TP — Top', defaultCategory: 'tops' as CategorySlug },
  { code: 'BT', label: 'BT — Bottom', defaultCategory: 'bottoms' as CategorySlug },
  { code: 'AC', label: 'AC — Accessory', defaultCategory: 'accessories' as CategorySlug },
] as const;

export const SKU_COLOR_PRESETS = [
  { code: 'PRP', label: 'PRP — Velvet Purple' },
  { code: 'WIN', label: 'WIN — Wine Burgundy' },
  { code: 'IVR', label: 'IVR — Warm Ivory' },
  { code: 'GLD', label: 'GLD — Antique Gold' },
  { code: 'CHR', label: 'CHR — Soft Charcoal' },
  { code: 'STN', label: 'STN — Warm Stone' },
  { code: 'SGE', label: 'SGE — Sage' },
  { code: 'BLK', label: 'BLK — Charcoal Black' },
] as const;

export const BRAND_SKU_REGEX = /^HR-[A-Z]{2,4}-\d{3}-[A-Z]{2,4}-[A-Z0-9]{1,4}$/;

export function suggestCollectionCodeForCategory(category: CategorySlug): string {
  switch (category) {
    case 'kurtis':
      return 'FS';
    case 'dresses':
      return 'DR';
    case 'co-ord-sets':
      return 'CO';
    case 'tops':
      return 'TP';
    case 'bottoms':
      return 'BT';
    case 'accessories':
      return 'AC';
    default:
      return 'KF';
  }
}

export function deriveColorCode(colorName: string): string {
  const lower = colorName.toLowerCase();
  if (lower.includes('purple') || lower.includes('plum')) return 'PRP';
  if (lower.includes('wine') || lower.includes('burgundy') || lower.includes('maroon')) return 'WIN';
  if (lower.includes('ivory') || lower.includes('cream') || lower.includes('ecru')) return 'IVR';
  if (lower.includes('gold') || lower.includes('zari')) return 'GLD';
  if (lower.includes('charcoal') || lower.includes('espresso')) return 'CHR';
  if (lower.includes('stone') || lower.includes('beige') || lower.includes('sand')) return 'STN';
  if (lower.includes('black')) return 'BLK';
  if (lower.includes('sage') || lower.includes('olive')) return 'SGE';

  const letters = colorName.replace(/[^a-zA-Z]/g, '').toUpperCase();
  return (letters.slice(0, 3) || 'CLR').padEnd(3, 'X');
}

export function buildBrandSku(params: {
  collectionCode: string;
  styleNumber: string | number;
  colorCode: string;
  sizeCode: string;
}): string {
  const col =
    params.collectionCode.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 4) || 'FS';
  const digits = String(params.styleNumber).replace(/\D/g, '');
  const styleNum = (digits || '001').slice(-3).padStart(3, '0');
  const clr =
    params.colorCode.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 4) || 'WIN';
  const sz =
    params.sizeCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || 'M';

  return `HR-${col}-${styleNum}-${clr}-${sz}`;
}

export function getNextStyleNumber(existingSkus: string[], collectionCode: string): string {
  const upperCol = collectionCode.toUpperCase();
  let maxNum = 0;
  for (const sku of existingSkus) {
    const match = sku.toUpperCase().match(/^HR-([A-Z]{2,4})-(\d{3})-/);
    if (match && (!upperCol || match[1] === upperCol)) {
      const n = parseInt(match[2], 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return String(maxNum + 1).padStart(3, '0');
}

export function isDuplicateSku(
  candidateSku: string,
  existingProducts: Array<{ id: string; sku: string }>,
  excludeProductId?: string
): boolean {
  const normalized = candidateSku.trim().toUpperCase();
  if (!normalized) return false;
  return existingProducts.some(
    (p) => p.id !== excludeProductId && p.sku.trim().toUpperCase() === normalized
  );
}
