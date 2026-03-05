import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import type { OrderedProduct } from './order-total.service';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  constructor(private supabaseService: SupabaseService) {}

  async createOrder(
    orderTime: string,
    products: OrderedProduct[],
    observaciones?: string,
    userId?: string
  ): Promise<number> {
    const client = this.supabaseService.getClient();

    // Resolve user id if not provided
    let usuarioId = userId;
    if (!usuarioId) {
      try {
        const userResp = await client.auth.getUser();
        usuarioId = userResp.data.user?.id ?? undefined;
      } catch (err) {
        // leave undefined
      }
    }

    if (!usuarioId) {
      throw new Error('Usuario no autenticado. Inicia sesión antes de realizar el pedido.');
    }

    // Calculate total and group products by name
    const total = Number(
      products
        .reduce((acc, p) => acc + p.amount, 0)
        .toFixed(2)
    );

    // Insert pedido
    const { data: pedidoData, error: pedidoError } = await client
      .from('pedidos')
      .insert({
        usuario_id: usuarioId,
        hora_recogida: orderTime,
        total,
        observaciones: observaciones ?? null,
      })
      .select('id')
      .single();

    if (pedidoError || !pedidoData) {
      throw new Error(`Error al crear pedido: ${pedidoError?.message ?? 'desconocido'}`);
    }

    const pedidoId: number = pedidoData.id;

    // Build quantities per product name
    const counts = new Map<string, { quantity: number; sampleAmount: number }>();
    for (const p of products) {
      const existing = counts.get(p.name);
      if (existing) {
        existing.quantity += 1;
      } else {
        counts.set(p.name, { quantity: 1, sampleAmount: p.amount });
      }
    }

    const detalleRows: Array<any> = [];

    try {
      for (const [name, info] of counts.entries()) {
        // Try to find product id and price in productos
        const { data: prodData, error: prodError } = await client
          .from('productos')
          .select('id, precio')
          .ilike('nombre', name)
          .maybeSingle();

        if (prodError) {
          throw new Error(`Error al buscar producto '${name}': ${prodError.message}`);
        }

        if (!prodData) {
          throw new Error(`Producto no encontrado en base de datos: ${name}`);
        }

        const precio = Number(prodData.precio);
        const cantidad = info.quantity;
        detalleRows.push({
          pedido_id: pedidoId,
          producto_id: prodData.id,
          cantidad,
          precio_unitario: precio,
          subtotal: Number((precio * cantidad).toFixed(2)),
        });
      }

      const { error: detalleError } = await client.from('detalle_pedido').insert(detalleRows);

      if (detalleError) {
        // rollback pedido
        await client.from('pedidos').delete().eq('id', pedidoId);
        throw new Error(`Error al crear detalle_pedido: ${detalleError.message}`);
      }

      return pedidoId;
    } catch (err) {
      // On any error, ensure we remove the created pedido
      try {
        await client.from('pedidos').delete().eq('id', pedidoId);
      } catch {
        // ignore
      }
      throw err;
    }
  }
}
