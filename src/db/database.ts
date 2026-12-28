import Dexie, { type Table } from 'dexie';
import type {
  ProductItem,
  SaleLineItem,
  SaleRecord,
  ShopProfile,
  StockMovement,
  StockMovementType,
} from '../types';

export class RefilloDB extends Dexie {
  products!: Table<ProductItem, number>;
  sales!: Table<SaleRecord, number>;
  profile!: Table<ShopProfile, number>;
  movements!: Table<StockMovement, number>;

  constructor() {
    super('refillo_db_v1');

    this.version(1).stores({
      products: '++id, name, category, stock, reorderLevel, daysSinceLastSale',
      sales: '++id, productId, createdAt',
      profile: '++id, name, shopType',
    });

    this.version(2).stores({
      products: '++id, name, category, stock, reorderLevel, barcode, expiryDate, daysSinceLastSale',
      sales: '++id, productId, createdAt',
      profile: '++id, name, shopType',
      movements: '++id, productId, type, createdAt',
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
    purchasePrice: 238,
    price: 265,
    barcode: '8901725181222',
    expiryDate: '2027-03-15',
    daysSinceLastSale: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Tata Salt 1kg',
    hindiName: 'टाटा नमक 1kg',
    category: 'Essentials',
    unit: 'packet',
    stock: 0,
    reorderLevel: 10,
    purchasePrice: 23,
    price: 28,
    barcode: '8904043901015',
    daysSinceLastSale: 2,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Fortune Mustard Oil 1L',
    hindiName: 'सरसों तेल 1L',
    category: 'Oils & Ghee',
    unit: 'litre',
    stock: 18,
    reorderLevel: 8,
    purchasePrice: 145,
    price: 162,
    barcode: '8906007280044',
    expiryDate: '2027-09-20',
    daysSinceLastSale: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Parle-G Gold 100g',
    hindiName: 'पारले-जी बिस्किट',
    category: 'Snacks & Biscuits',
    unit: 'packet',
    stock: 4,
    reorderLevel: 15,
    purchasePrice: 8,
    price: 10,
    barcode: '8901719110023',
    expiryDate: '2027-04-10',
    daysSinceLastSale: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Maggi Noodles 70g',
    hindiName: 'मैगी नूडल्स',
    category: 'Snacks & Biscuits',
    unit: 'packet',
    stock: 24,
    reorderLevel: 12,
    purchasePrice: 11.5,
    price: 14,
    barcode: '8901058851298',
    expiryDate: '2027-06-30',
    daysSinceLastSale: 1,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Red Label Tea 250g',
    hindiName: 'रेड लेबल चाय',
    category: 'Beverages',
    unit: 'packet',
    stock: 2,
    reorderLevel: 5,
    purchasePrice: 118,
    price: 135,
    barcode: '8901030705201',
    expiryDate: '2027-08-01',
    daysSinceLastSale: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Saffola Oats 500g',
    hindiName: 'सफोला ओट्स',
    category: 'Breakfast',
    unit: 'packet',
    stock: 9,
    reorderLevel: 4,
    purchasePrice: 98,
    price: 118,
    expiryDate: '2027-05-12',
    daysSinceLastSale: 46,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Chyawanprash 500g',
    hindiName: 'च्यवनप्राश 500g',
    category: 'Personal & Health',
    unit: 'piece',
    stock: 6,
    reorderLevel: 3,
    purchasePrice: 185,
    price: 215,
    expiryDate: '2027-11-30',
    daysSinceLastSale: 62,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Toor Dal Loose',
    hindiName: 'तूर दाल',
    category: 'Atta & Grains',
    unit: 'kg',
    stock: 22,
    reorderLevel: 10,
    purchasePrice: 132,
    price: 156,
    daysSinceLastSale: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Colgate Toothpaste 100g',
    hindiName: 'कोलगेट टूथपेस्ट',
    category: 'Personal & Health',
    unit: 'piece',
    stock: 3,
    reorderLevel: 8,
    purchasePrice: 54,
    price: 65,
    barcode: '8901314010520',
    expiryDate: '2027-12-01',
    daysSinceLastSale: 1,
    updatedAt: new Date().toISOString(),
  },
];

export async function ensureSeeded() {
  const count = await db.products.count();
  if (count === 0) {
    await db.transaction('rw', db.products, db.movements, async () => {
      const now = new Date().toISOString();
      for (const sample of SAMPLE_PRODUCTS) {
        const id = await db.products.add({ ...sample, updatedAt: now });
        await db.movements.add({
          productId: id,
          productName: sample.name,
          type: 'opening',
          delta: sample.stock,
          previousStock: 0,
          newStock: sample.stock,
          note: 'Sample stock',
          createdAt: now,
        });
      }
    });
  }
}

export async function recordQuickSale(productId: number, qty = 1) {
  const result = await recordMultiItemSale([{ productId, qty }]);
  return result.ok;
}

export async function recordMultiItemSale(
  cart: { productId: number; qty: number }[]
): Promise<{ ok: boolean; error?: string; sale?: SaleRecord }> {
  const cleanCart = cart.filter((c) => c.qty > 0);
  if (cleanCart.length === 0) {
    return { ok: false, error: 'Add at least one product.' };
  }

  let savedSale: SaleRecord | undefined;
  let errorMsg: string | undefined;

  await db.transaction('rw', db.products, db.sales, db.movements, async () => {
    const now = new Date().toISOString();
    const lines: SaleLineItem[] = [];

    for (const entry of cleanCart) {
      const product = await db.products.get(entry.productId);
      if (!product) {
        errorMsg = 'One of the selected products no longer exists.';
        throw new Error(errorMsg);
      }
      if (entry.qty > product.stock) {
        errorMsg = `Only ${product.stock} ${product.unit} left for ${product.name}.`;
        throw new Error(errorMsg);
      }
      lines.push({
        productId: entry.productId,
        productName: product.name,
        unit: product.unit,
        qty: entry.qty,
        price: product.price,
        lineTotal: product.price * entry.qty,
      });
    }

    const totalQty = lines.reduce((sum, l) => sum + l.qty, 0);
    const grandTotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    const summaryName =
      lines.length === 1
        ? lines[0].productName
        : `${lines[0].productName} + ${lines.length - 1} more`;

    for (const line of lines) {
      const product = await db.products.get(line.productId);
      if (!product) continue;
      const newStock = product.stock - line.qty;
      await db.products.update(line.productId, {
        stock: newStock,
        daysSinceLastSale: 0,
        updatedAt: now,
      });
      await db.movements.add({
        productId: line.productId,
        productName: line.productName,
        type: 'sale',
        delta: -line.qty,
        previousStock: product.stock,
        newStock,
        note: lines.length > 1 ? `Bill (${lines.length} items)` : 'Counter sale',
        createdAt: now,
      });
    }

    const saleObj: SaleRecord = {
      productId: lines[0].productId,
      productName: summaryName,
      qty: totalQty,
      total: grandTotal,
      items: lines,
      createdAt: now,
    };

    const id = await db.sales.add(saleObj);
    savedSale = { ...saleObj, id };
  }).catch(() => {
    // Transaction rolled back cleanly; errorMsg is already populated
  });

  if (errorMsg || !savedSale) {
    return { ok: false, error: errorMsg || 'Could not complete sale.' };
  }
  return { ok: true, sale: savedSale };
}

export async function restockItem(productId: number, qty = 5, note = 'Quick restock') {
  await adjustStock(productId, 'in', qty, note);
}

export async function adjustStock(
  productId: number,
  mode: Extract<StockMovementType, 'in' | 'damage' | 'correct'>,
  value: number,
  note?: string
) {
  await db.transaction('rw', db.products, db.movements, async () => {
    const product = await db.products.get(productId);
    if (!product) return;

    const cleanVal = Math.max(0, value);
    let newStock = product.stock;

    if (mode === 'in') {
      if (cleanVal === 0) return;
      newStock = product.stock + cleanVal;
    } else if (mode === 'damage') {
      if (cleanVal === 0) return;
      newStock = Math.max(0, product.stock - cleanVal);
    } else {
      newStock = cleanVal;
    }

    const delta = newStock - product.stock;
    const now = new Date().toISOString();

    await db.products.update(productId, {
      stock: newStock,
      updatedAt: now,
    });

    await db.movements.add({
      productId,
      productName: product.name,
      type: mode,
      delta,
      previousStock: product.stock,
      newStock,
      note: note?.trim() || undefined,
      createdAt: now,
    });
  });
}

export async function addProduct(input: Omit<ProductItem, 'id' | 'updatedAt'>) {
  return db.transaction('rw', db.products, db.movements, async () => {
    const now = new Date().toISOString();
    const id = await db.products.add({
      ...input,
      updatedAt: now,
    });
    await db.movements.add({
      productId: id,
      productName: input.name,
      type: 'opening',
      delta: input.stock,
      previousStock: 0,
      newStock: input.stock,
      note: 'Opening stock',
      createdAt: now,
    });
    return id;
  });
}

export async function updateProduct(
  productId: number,
  updates: Partial<Omit<ProductItem, 'id'>>
) {
  await db.transaction('rw', db.products, db.movements, async () => {
    const existing = await db.products.get(productId);
    if (!existing) return;
    const now = new Date().toISOString();
    const nextName = updates.name ?? existing.name;
    const nextStock = updates.stock ?? existing.stock;

    await db.products.update(productId, {
      ...updates,
      updatedAt: now,
    });

    if (nextStock !== existing.stock) {
      await db.movements.add({
        productId,
        productName: nextName,
        type: 'correct',
        delta: nextStock - existing.stock,
        previousStock: existing.stock,
        newStock: nextStock,
        note: 'Edited product quantity',
        createdAt: now,
      });
    }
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
  await db.transaction('rw', db.products, db.sales, db.movements, async () => {
    await db.products.clear();
    await db.sales.clear();
    await db.movements.clear();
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
