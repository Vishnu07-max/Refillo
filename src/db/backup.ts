import { db } from './database';
import type { ProductItem, SaleRecord, ShopProfile, StockMovement } from '../types';

export interface RefilloBackupFile {
  app: 'REFILLO';
  schemaVersion: 2;
  exportedAt: string;
  data: {
    profile: ShopProfile[];
    products: ProductItem[];
    sales: SaleRecord[];
    movements: StockMovement[];
  };
}

export async function buildBackupPayload(): Promise<RefilloBackupFile> {
  const [profile, products, sales, movements] = await Promise.all([
    db.profile.toArray(),
    db.products.toArray(),
    db.sales.toArray(),
    db.movements.toArray(),
  ]);

  return {
    app: 'REFILLO',
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    data: {
      profile,
      products,
      sales,
      movements,
    },
  };
}

export async function downloadBackupJson(): Promise<void> {
  const payload = await buildBackupPayload();
  const dateStamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `refillo-backup-${dateStamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function parseBackupFile(file: File): Promise<RefilloBackupFile> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('This file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup file format is invalid.');
  }

  const candidate = parsed as Partial<RefilloBackupFile>;
  if (candidate.app !== 'REFILLO' || !candidate.data) {
    throw new Error('This file is not a REFILLO backup file.');
  }

  const { profile, products, sales, movements } = candidate.data;
  if (
    !Array.isArray(profile) ||
    !Array.isArray(products) ||
    !Array.isArray(sales) ||
    !Array.isArray(movements)
  ) {
    throw new Error('Backup data is incomplete or corrupted.');
  }

  return candidate as RefilloBackupFile;
}

export async function restoreBackupPayload(backup: RefilloBackupFile): Promise<void> {
  await db.transaction('rw', db.profile, db.products, db.sales, db.movements, async () => {
    await db.profile.clear();
    await db.products.clear();
    await db.sales.clear();
    await db.movements.clear();

    if (backup.data.profile.length > 0) {
      await db.profile.bulkAdd(backup.data.profile);
    }
    if (backup.data.products.length > 0) {
      await db.products.bulkAdd(backup.data.products);
    }
    if (backup.data.sales.length > 0) {
      await db.sales.bulkAdd(backup.data.sales);
    }
    if (backup.data.movements.length > 0) {
      await db.movements.bulkAdd(backup.data.movements);
    }
  });
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage && navigator.storage.persist) {
      return await navigator.storage.persist();
    }
  } catch {
    // Ignore unsupported browsers
  }
  return false;
}
