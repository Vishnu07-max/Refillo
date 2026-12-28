import type { AppLanguage, ProductItem, SaleRecord } from '../../types';

export interface ReorderConfig {
  leadTimeDays: number;
  safetyStock: number;
  fallbackMultiplier: number;
  lookbackDays?: number;
}

export interface ReorderRow {
  product: ProductItem;
  status: 'out' | 'low';
  avgDailySales: number;
  totalSoldInWindow: number;
  usedSalesHistory: boolean;
  suggestedQty: number;
  estimatedCost: number | null;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Computes average daily sales per product from real IndexedDB sale records.
 * Supports both multi-item bills (sale.items[]) and single-item legacy records.
 */
export function buildReorderRows(
  products: ProductItem[],
  sales: SaleRecord[],
  config: ReorderConfig
): ReorderRow[] {
  const lookbackDays = Math.max(1, config.lookbackDays ?? 30);
  const cutoff = Date.now() - lookbackDays * MS_PER_DAY;

  const soldByProduct = new Map<number, number>();
  let oldestSaleTs = Date.now();

  for (const sale of sales) {
    const ts = new Date(sale.createdAt).getTime();
    if (Number.isNaN(ts) || ts < cutoff) continue;
    if (ts < oldestSaleTs) oldestSaleTs = ts;

    if (sale.items && sale.items.length > 0) {
      for (const line of sale.items) {
        soldByProduct.set(
          line.productId,
          (soldByProduct.get(line.productId) ?? 0) + line.qty
        );
      }
    } else {
      soldByProduct.set(
        sale.productId,
        (soldByProduct.get(sale.productId) ?? 0) + sale.qty
      );
    }
  }

  // Span in days (at least 1 day so a fresh day's sales don't divide by zero)
  const observedDays = Math.max(
    1,
    Math.min(lookbackDays, Math.ceil((Date.now() - oldestSaleTs) / MS_PER_DAY))
  );

  const candidates = products
    .filter((p) => p.stock <= p.reorderLevel)
    .sort((a, b) => {
      // Out-of-stock items always float to the top
      if (a.stock === 0 && b.stock > 0) return -1;
      if (b.stock === 0 && a.stock > 0) return 1;
      return a.stock - b.stock;
    });

  return candidates.map((product) => {
    const status: 'out' | 'low' = product.stock === 0 ? 'out' : 'low';
    const sold = product.id !== undefined ? (soldByProduct.get(product.id) ?? 0) : 0;
    const usedSalesHistory = sold > 0;
    const avgDailySales = usedSalesHistory ? sold / observedDays : 0;

    let targetStock: number;
    if (usedSalesHistory) {
      targetStock = Math.ceil(avgDailySales * config.leadTimeDays + config.safetyStock);
    } else {
      const baseTarget = Math.max(
        Math.ceil(product.reorderLevel * config.fallbackMultiplier),
        product.reorderLevel + config.safetyStock
      );
      targetStock = baseTarget;
    }

    const suggestedQty = Math.max(1, targetStock - product.stock);
    const unitCost = product.purchasePrice;
    const estimatedCost = unitCost !== undefined ? unitCost * suggestedQty : null;

    return {
      product,
      status,
      avgDailySales,
      totalSoldInWindow: sold,
      usedSalesHistory,
      suggestedQty,
      estimatedCost,
    };
  });
}

export function formatWhatsAppOrder(
  shopName: string,
  lang: AppLanguage,
  rows: ReorderRow[],
  overrides: Record<number, number>
): string {
  const dateStr = new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const header =
    lang === 'hi'
      ? `*REFILLO ऑर्डर लिस्ट*\nदुकान: ${shopName}\nतारीख: ${dateStr}\n------------------------`
      : `*REFILLO Reorder List*\nShop: ${shopName}\nDate: ${dateStr}\n------------------------`;

  const lines = rows.map((row, idx) => {
    const pid = row.product.id ?? idx;
    const qty = overrides[pid] ?? row.suggestedQty;
    const name = lang === 'hi' ? row.product.hindiName : row.product.name;
    const tag = row.status === 'out' ? (lang === 'hi' ? ' [ख़त्म]' : ' [OUT]') : '';
    return `${idx + 1}. ${name}${tag}\n   ${lang === 'hi' ? 'बचा:' : 'Current:'} ${row.product.stock} ${row.product.unit} | ${lang === 'hi' ? 'ऑर्डर:' : 'Order:'} *${qty} ${row.product.unit}*`;
  });

  const footer =
    lang === 'hi'
      ? `\n------------------------\nकुल आइटम: ${rows.length}\nकृपया उपलब्धता और रेट बता दें। धन्यवाद!`
      : `\n------------------------\nTotal items: ${rows.length}\nPlease confirm availability & rate. Thank you!`;

  return `${header}\n${lines.join('\n')}${footer}`;
}
