import { requireSupabase } from '../lib/supabase/client';
import type { ProductRow, StockMovementRow } from '../lib/supabase/database.types';
import { AppServiceError, toUserErrorMessage } from '../lib/supabase/errors';

export const stockService = {
  async adjustStock(
    shopId: string,
    productId: string,
    mode: 'in' | 'damage' | 'correct',
    quantity: number
  ): Promise<ProductRow> {
    if (quantity < 0) {
      throw new AppServiceError('Quantity cannot be negative.');
    }

    const client = requireSupabase();
    const { data, error } = await client.rpc('adjust_stock_atomic', {
      p_shop_id: shopId,
      p_product_id: productId,
      p_mode: mode,
      p_quantity: quantity,
    });

    if (error || !data) {
      throw new AppServiceError(
        toUserErrorMessage(error, 'Could not update stock.'),
        error?.code
      );
    }
    return data as ProductRow;
  },

  async listMovements(shopId: string, limit = 100): Promise<StockMovementRow[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('stock_movements')
      .select('*')
      .eq('shop_id', shopId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return (data ?? []) as StockMovementRow[];
  },
};
