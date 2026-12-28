import Dexie, { type Table } from 'dexie';
import type { ProductItem, SaleRecord, ShopProfile } from '../types';

export class RefilloDB extends Dexie {
  products!: Table<ProductItem, number>;
  sales!: Table<SaleRecord, number>;
  profile!: Table<ShopProfile, number>;

  constructor() {
    super('refillo_db_v1');
    this.version(1).stores({
      products: '++id, name, category, stock, reorderLevel, daysSinceLastSale',
      sales: '++id, productId, createdAt',
      profile: '++id, name, shopType',
    });
  }
}

export const db = new RefilloDB();

export const SAMPLE_PRODUCTS: Omit<ProductItem, 'id'>[] = [
  {
    name: 'Aashirvaad Atta 5kg',
    hindiName: 'आशीर्वाद आटा 5kg',
    category: 'Atta & Grains',
    unit: 'bag',
    stock: 2,
    reorderLevel: 6,
    price: 265,
    daysSinceLastSale: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Tata Salt 1kg',
    hindiName: 'टाटा नमक 1kg',
    category: 'Essentials',
    unit: 'pkt',
    stock: 0,
    reorderLevel: 10,
    price: 28,
    daysSinceLastSale: 2,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Fortune Mustard Oil 1L',
    hindiName: 'सरसों तेल 1L',
    category: 'Oils',
    unit: 'btl',
    stock: 18,
    reorderLevel: 8,
    price: 162,
    daysSinceLastSale: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Parle-G Gold 100g',
    hindiName: 'पारले-जी बिस्किट',
    category: 'Snacks',
    unit: 'pkt',
    stock: 4,
    reorderLevel: 15,
    price: 10,
    daysSinceLastSale: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Maggi Noodles 70g',
    hindiName: 'मैगी नूडल्स',
    category: 'Snacks',
    unit: 'pkt',
    stock: 24,
    reorderLevel: 12,
    price: 14,
    daysSinceLastSale: 1,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Red Label Tea 250g',
    hindiName: 'रेड लेबल चाय',
    category: 'Beverages',
    unit: 'pkt',
    stock: 2,
    reorderLevel: 5,
    price: 135,
    daysSinceLastSale: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Saffola Oats 500g',
    hindiName: 'सफोला ओट्स',
    category: 'Breakfast',
    unit: 'pkt',
    stock: 9,
    reorderLevel: 4,
    price: 118,
    daysSinceLastSale: 46,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Chyawanprash 500g',
    hindiName: 'च्यवनप्राश 500g',
    category: 'Wellness',
    unit: 'jar',
    stock: 6,
    reorderLevel: 3,
    price: 215,
    daysSinceLastSale: 62,
    updatedAt: new Date().toISOString(),
  },
];

export async function ensureSeeded() {
  const count = await db.products.count();
  if (count === 0) {
    await db.products.bulkAdd(SAMPLE_PRODUCTS);
  }
}

export async function recordQuickSale(productId: number, qty = 1) {
  let ok = false;
  await db.transaction('rw', db.products, db.sales, async () => {
    const product = await db.products.get(productId);
    if (!product || product.stock < qty || qty <= 0) return;
    await db.products.update(productId, {
      stock: product.stock - qty,
      daysSinceLastSale: 0,
      updatedAt: new Date().toISOString(),
    });
    await db.sales.add({
      productId,
      productName: product.name,
      qty,
      total: product.price * qty,
      createdAt: new Date().toISOString(),
    });
    ok = true;
  });
  return ok;
}

export async function restockItem(productId: number, qty = 5) {
  const product = await db.products.get(productId);
  if (!product || qty <= 0) return;
  await db.products.update(productId, {
    stock: product.stock + qty,
    updatedAt: new Date().toISOString(),
  });
}

export async function addProduct(input: Omit<ProductItem, 'id' | 'updatedAt'>) {
  return db.products.add({
    ...input,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteProduct(productId: number) {
  await db.products.delete(productId);
}

export async function saveShopProfile(partial: Partial<ShopProfile>) {
  const existing = await db.profile.toCollection().first();
  if (existing && existing.id !== undefined) {
    await db.profile.update(existing.id, partial);
  } else {
    await db.profile.add({
      name: partial.name || 'My Dukaan',
      ownerName: partial.ownerName || '',
      shopType: partial.shopType || 'kirana',
      phone: partial.phone || '',
      language: partial.language || 'en',
      deadStockDays: partial.deadStockDays ?? 30,
      createdAt: new Date().toISOString(),
    });
  }
}

export async function clearShopData() {
  await db.transaction('rw', db.products, db.sales, async () => {
    await db.products.clear();
    await db.sales.clear();
  });
}

export function isToday(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}
