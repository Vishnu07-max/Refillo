export type AppLanguage = 'en' | 'hi';

export type AppRoute = '/' | '/demo' | '/login' | '/get-started' | '/dashboard';

export type ShopType = 'kirana' | 'chemist' | 'hardware' | 'stationery';

export type DashboardTab = 'overview' | 'stock' | 'reorder' | 'sales' | 'settings';

export interface ProductItem {
  id?: number;
  name: string;
  hindiName: string;
  category: string;
  unit: string;
  stock: number;
  reorderLevel: number;
  price: number;
  daysSinceLastSale: number;
  updatedAt: string;
}

export interface SaleRecord {
  id?: number;
  productId: number;
  productName: string;
  qty: number;
  total: number;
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
  createdAt: string;
}
