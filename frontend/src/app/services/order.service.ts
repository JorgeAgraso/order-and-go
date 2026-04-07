import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';
import type { OrderedProduct } from './order-total.service';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  constructor(private apiService: ApiService) {}

  async createOrder(
    orderTime: string,
    products: OrderedProduct[],
    observaciones?: string
  ): Promise<number> {
    try {
      // Agrupar productos por ID y contar cantidades
      const productMap = new Map<number, number>();
      
      for (const p of products) {
        if (p.productId) {
          const currentQty = productMap.get(p.productId) || 0;
          productMap.set(p.productId, currentQty + 1);
        }
      }

      // Convertir a formato del backend
      const productosDTO = Array.from(productMap.entries()).map(([productoId, cantidad]) => ({
        productoId,
        cantidad
      }));

      const pedidoDTO = {
        productos: productosDTO,
        horaRecogida: orderTime,
        observaciones: observaciones || undefined
      };

      const response = await firstValueFrom(
        this.apiService.crearPedido(pedidoDTO)
      );

      return response.id;
    } catch (error: any) {
      console.error('Error al crear pedido:', error);
      
      if (error.status === 400) {
        throw new Error(error.error?.message || 'Error al crear el pedido. Verifica los datos.');
      }
      
      throw new Error('Error al conectar con el servidor. Inténtalo de nuevo.');
    }
  }

  async getMyOrders(): Promise<any[]> {
    try {
      const data = await firstValueFrom(this.apiService.getMisPedidos());
      return data || [];
    } catch (error) {
      console.error('Error al obtener pedidos:', error);
      return [];
    }
  }

  async getOrderById(orderId: number): Promise<any | null> {
    try {
      const data = await firstValueFrom(this.apiService.getPedidoById(orderId));
      return data;
    } catch (error) {
      console.error(`Error al obtener pedido ${orderId}:`, error);
      return null;
    }
  }

  async cancelOrder(orderId: number): Promise<boolean> {
    try {
      await firstValueFrom(this.apiService.cancelarPedido(orderId));
      return true;
    } catch (error) {
      console.error(`Error al cancelar pedido ${orderId}:`, error);
      return false;
    }
  }

  async getPendingOrders(): Promise<any[]> {
    try {
      const data = await firstValueFrom(this.apiService.getPedidosPendientes());
      return data || [];
    } catch (error) {
      console.error('Error al obtener pedidos pendientes:', error);
      return [];
    }
  }

  async changeOrderStatus(orderId: number, estado: string): Promise<any | null> {
    try {
      const data = await firstValueFrom(this.apiService.cambiarEstadoPedido(orderId, estado));
      return data;
    } catch (error) {
      console.error(`Error al cambiar estado del pedido ${orderId}:`, error);
      return null;
    }
  }
}