import { requireSupabase } from '../lib/supabase/client';
import type { CategoryRow, ProductRow } from '../lib/supabase/database.types';
import { AppServiceError, toUserErrorMessage } from '../lib/supabase/errors';

export interface CreateProductInput {
  shop_id: string;
  category_id?: string | null;
  name: string;
  barcode?: string | null;
  purchase_price?: number | null;
  selling_price: number;
  quantity: number;
  minimum_stock: number;
  unit: string;
  expiry_date?: string | null;
}

export const productService = {
  async listProducts(shopId: string): Promise<ProductRow[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('products')
      .select('*')
      .eq('shop_id', shopId)
      .order('updated_at', { ascending: false });

    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return (data ?? []) as ProductRow[];
  },

  async findByBarcode(shopId: string, barcode: string): Promise<ProductRow | null> {
    const clean = barcode.trim();
    if (!clean) return null;

    const client = requireSupabase();
    const { data, error } = await client
      .from('products')
      .select('*')
      .eq('shop_id', shopId)
      .eq('barcode', clean)
      .maybeSingle();

    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return (data as ProductRow | null) ?? null;
  },

  async createProduct(input: CreateProductInput): Promise<ProductRow> {
    if (!input.name.trim()) throw new AppServiceError('Product name is required.');
    if (input.selling_price < 0) throw new AppServiceError('Selling price cannot be negative.');
    if (input.quantity < 0) throw new AppServiceError('Quantity cannot be negative.');
    if (input.minimum_stock < 0) throw new AppServiceError('Minimum stock cannot be negative.');

    const client = requireSupabase();
    const { data, error } = await client
      .from('products')
      .insert({
        ...input,
        name: input.name.trim(),
        barcode: input.barcode?.trim() || null,
        expiry_date: input.expiry_date || null,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new AppServiceError(toUserErrorMessage(error, 'Could not add product.'), error?.code);
    }
    return data as ProductRow;
  },

  async updateProduct(
    productId: string,
    updates: Partial<Omit<CreateProductInput, 'shop_id'>>
  ): Promise<ProductRow> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('products')
      .update(updates)
      .eq('id', productId)
      .select('*')
      .single();

    if (error || !data) {
      throw new AppServiceError(
        toUserErrorMessage(error, 'Could not update product.'),
        error?.code
      );
    }
    return data as ProductRow;
  },

  async deleteProduct(productId: string): Promise<void> {
    const client = requireSupabase();
    const { error } = await client.from('products').delete().eq('id', productId);
    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
  },

  async listCategories(shopId: string): Promise<CategoryRow[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('categories')
      .select('*')
      .eq('shop_id', shopId)
      .order('name', { ascending: true });

    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return (data ?? []) as CategoryRow[];
  },

  async createCategory(shopId: string, name: string): Promise<CategoryRow> {
    if (!name.trim()) throw new AppServiceError('Category name is required.');
    const client = requireSupabase();
    const { data, error } = await client
      .from('categories')
      .insert({ shop_id: shopId, name: name.trim() })
      .select('*')
      .single();

    if (error || !data) {
      throw new AppServiceError(toUserErrorMessage(error), error?.code);
    }
    return data as CategoryRow;
  },
};
