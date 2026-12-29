export type AppLanguage = 'en' | 'hi';

export type AppRoute = '/' | '/demo' | '/login' | '/get-started' | '/dashboard';

export type ShopType = 'kirana' | 'chemist' | 'hardware' | 'stationery';

export type DashboardTab = 'overview' | 'stock' | 'sale' | 'reorder' | 'expiry' | 'deadstock' | 'sales' | 'settings';

export type StockMovementType = 'opening' | 'in' | 'sale' | 'damage' | 'correct';

export interface ProductItem {
  id?: number;
  name: string;
  hindiName: string;
  category: string;
  unit: string;
  stock: number;
  reorderLevel: number;
  purchasePrice?: number;
  price: number; // Selling price
  barcode?: string;
  expiryDate?: string; // YYYY-MM-DD
  daysSinceLastSale: number;
  updatedAt: string;
}

export interface StockMovement {
  id?: number;
  productId: number;
  productName: string;
  type: StockMovementType;
  delta: number; // + for incoming, - for sale/damage, signed diff for correction
  previousStock: number;
  newStock: number;
  note?: string;
  createdAt: string;
}

export interface SaleLineItem {
  productId: number;
  productName: string;
  unit: string;
  qty: number;
  price: number;
  lineTotal: number;
}

export interface SaleRecord {
  id?: number;
  productId: number;
  productName: string;
  qty: number;
  total: number;
  items?: SaleLineItem[];
  createdAt: string;
}

export interface ShopProfile {
  id?: number;
  name: string;
  ownerName: string;
  shopType: ShopType;
  phone: string;
  language: AppLanguage;
  deadStockDays?: number;
  leadTimeDays?: number;
  safetyStock?: number;
  fallbackMultiplier?: number;
  createdAt: string;
}
