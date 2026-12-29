import { requireSupabase } from '../lib/supabase/client';
import type { PaymentMethod, SaleItemRow, SaleRow } from '../lib/supabase/database.types';
import { getDeviceId } from '../lib/supabase/deviceId';
import { AppServiceError, toUserErrorMessage } from '../lib/supabase/errors';

export interface RecordSaleInput {
  shopId: string;
  paymentMethod?: PaymentMethod;
  clientTxId?: string;
  items: { product_id: string; quantity: number }[];
}

export interface SaleWithItems extends SaleRow {
  sale_items: SaleItemRow[];
}

export const salesService = {
  /**
   * Executes an atomic PostgreSQL transaction via `record_sale_atomic`.
   * Uses `client_tx_id` idempotency key to prevent duplicate sales on retries.
   */
  async recordSale(input: RecordSaleInput): Promise<SaleRow> {
    if (!input.items.length) {
      throw new AppServiceError('Add at least one product to record a sale.');
    }

    const client = requireSupabase();
    const clientTxId = input.clientTxId || `tx-${crypto.randomUUID()}`;
    const { data, error } = await client.rpc('record_sale_atomic', {
      p_shop_id: input.shopId,
      p_payment_method: input.paymentMethod ?? 'cash',
      p_device_id: getDeviceId(),
      p_client_tx_id: clientTxId,
      p_items: input.items,
    });

    if (error || !data) {
      throw new AppServiceError(toUserErrorMessage(error, 'Could not record sale.'), error?.code);
    }
    const wrapped = data as { sale?: SaleRow };
    return wrapped.sale ?? (data as SaleRow);
  },

  async listSales(shopId: string, limit = 100): Promise<SaleWithItems[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('sales')
      .select('*, sale_items(*)')
      .eq('shop_id', shopId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new AppServiceError(toUserErrorMessage(error), error.code);
    }
    return (data ?? []) as SaleWithItems[];
  },
};
