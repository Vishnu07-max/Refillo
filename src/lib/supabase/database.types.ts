export type ShopRole = 'owner' | 'manager' | 'staff';
export type PaymentMethod = 'cash' | 'upi' | 'card' | 'credit';
export type MovementType = 'opening' | 'in' | 'sale' | 'damage' | 'correct';
export type ReorderStatus = 'draft' | 'sent' | 'completed';

export interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  created_at: string;
}

export interface ShopRow {
  id: string;
  name: string;
  owner_id: string;
  address: string | null;
  phone: string | null;
  language: 'en' | 'hi';
  created_at: string;
  updated_at: string;
}

export interface ShopMemberRow {
  id: string;
  shop_id: string;
  user_id: string;
  role: ShopRole;
  created_at: string;
}

export interface CategoryRow {
  id: string;
  shop_id: string;
  name: string;
  created_at: string;
}

export interface SupplierRow {
  id: string;
  shop_id: string;
  name: string;
  phone: string | null;
  address: string | null;
  created_at: string;
}

export interface ProductRow {
  id: string;
  shop_id: string;
  category_id: string | null;
  name: string;
  barcode: string | null;
  purchase_price: number | null;
  selling_price: number;
  quantity: number;
  minimum_stock: number;
  unit: string;
  expiry_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface SaleRow {
  id: string;
  shop_id: string;
  total_amount: number;
  payment_method: PaymentMethod;
  created_at: string;
  created_by: string;
  device_id: string | null;
  client_tx_id: string | null;
}

export interface SaleItemRow {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface StockMovementRow {
  id: string;
  shop_id: string;
  product_id: string;
  movement_type: MovementType;
  quantity: number;
  previous_quantity: number;
  new_quantity: number;
  reference_id: string | null;
  created_at: string;
  created_by: string | null;
}

export interface ReorderListRow {
  id: string;
  shop_id: string;
  status: ReorderStatus;
  created_at: string;
}
