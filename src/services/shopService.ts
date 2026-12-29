import { requireSupabase } from '../lib/supabase/client';
import type { ShopMemberRow, ShopRow } from '../lib/supabase/database.types';
import { AppServiceError, toUserErrorMessage } from '../lib/supabase/errors';

export interface CreateShopInput {
  name: string;
  ownerName?: string;
  phone?: string;
  address?: string;
  language?: 'en' | 'hi';
}

export const shopService = {
  async createShop(input: CreateShopInput): Promise<ShopRow> {
    if (!input.name.trim()) {
      throw new AppServiceError('Shop name is required.');
    }

    const client = requireSupabase();
    const { data, error } = await client.rpc('create_shop_with_owner', {
      p_name: input.name.trim(),
      p_owner_name: input.ownerName?.trim() ?? '',
      p_phone: input.phone?.trim() || null,
      p_address: input.address?.trim() || null,
      p_language: input.language ?? 'en',
    });

    if (error || !data) {
      throw new AppServiceError(toUserErrorMessage(error, 'Could not create shop.'), error?.code);
    }
    return data as ShopRow;
  },

  async getMyShops(): Promise<ShopRow[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('shops')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return (data ?? []) as ShopRow[];
  },

  async updateShop(
    shopId: string,
    updates: Partial<Pick<ShopRow, 'name' | 'address' | 'phone' | 'language'>>
  ): Promise<ShopRow> {
    if (!shopId) {
      throw new AppServiceError('Shop ID is required.');
    }

    const client = requireSupabase();
    const { data, error } = await client
      .from('shops')
      .update(updates)
      .eq('id', shopId)
      .select('*')
      .single();

    if (error || !data) {
      throw new AppServiceError(toUserErrorMessage(error, 'Could not update shop.'), error?.code);
    }
    return data as ShopRow;
  },

  async getShopMembers(shopId: string): Promise<ShopMemberRow[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('shop_members')
      .select('*')
      .eq('shop_id', shopId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return (data ?? []) as ShopMemberRow[];
  },
};
