import { requireSupabase } from '../lib/supabase/client';
import type { ReorderListRow, ReorderStatus } from '../lib/supabase/database.types';
import { AppServiceError, toUserErrorMessage } from '../lib/supabase/errors';

export const reorderService = {
  async listReorderLists(shopId: string): Promise<ReorderListRow[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('reorder_lists')
      .select('*')
      .eq('shop_id', shopId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return (data ?? []) as ReorderListRow[];
  },

  async createReorderList(shopId: string, status: ReorderStatus = 'draft'): Promise<ReorderListRow> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('reorder_lists')
      .insert({ shop_id: shopId, status })
      .select('*')
      .single();

    if (error || !data) {
      throw new AppServiceError(toUserErrorMessage(error), error?.code);
    }
    return data as ReorderListRow;
  },

  async updateStatus(reorderListId: string, status: ReorderStatus): Promise<ReorderListRow> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('reorder_lists')
      .update({ status })
      .eq('id', reorderListId)
      .select('*')
      .single();

    if (error || !data) {
      throw new AppServiceError(toUserErrorMessage(error), error?.code);
    }
    return data as ReorderListRow;
  },
};
