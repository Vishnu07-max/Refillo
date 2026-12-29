import { requireSupabase } from '../lib/supabase/client';
import type { SupplierRow } from '../lib/supabase/database.types';
import { AppServiceError, toUserErrorMessage } from '../lib/supabase/errors';

export interface CreateSupplierInput {
  shop_id: string;
  name: string;
  phone?: string | null;
  address?: string | null;
}

export const supplierService = {
  async listSuppliers(shopId: string): Promise<SupplierRow[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('suppliers')
      .select('*')
      .eq('shop_id', shopId)
      .order('name', { ascending: true });

    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return (data ?? []) as SupplierRow[];
  },

  async createSupplier(input: CreateSupplierInput): Promise<SupplierRow> {
    if (!input.name.trim()) throw new AppServiceError('Supplier name is required.');
    const client = requireSupabase();
    const { data, error } = await client
      .from('suppliers')
      .insert({
        shop_id: input.shop_id,
        name: input.name.trim(),
        phone: input.phone?.trim() || null,
        address: input.address?.trim() || null,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new AppServiceError(toUserErrorMessage(error), error?.code);
    }
    return data as SupplierRow;
  },

  async updateSupplier(
    supplierId: string,
    updates: Partial<Pick<SupplierRow, 'name' | 'phone' | 'address'>>
  ): Promise<SupplierRow> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('suppliers')
      .update(updates)
      .eq('id', supplierId)
      .select('*')
      .single();

    if (error || !data) {
      throw new AppServiceError(toUserErrorMessage(error), error?.code);
    }
    return data as SupplierRow;
  },

  async deleteSupplier(supplierId: string): Promise<void> {
    const client = requireSupabase();
    const { error } = await client.from('suppliers').delete().eq('id', supplierId);
    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
  },
};
