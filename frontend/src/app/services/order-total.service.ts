import { Injectable, computed, signal } from '@angular/core';
import { OrderService } from './order.service';

export interface OrderedProduct {
  productId: number;
  name: string;
  amount: number;
}

export interface ConfirmedOrder {
  orderNumber: number;
  orderTime: string;
  total: number;
  products: OrderedProduct[];
  status: 'preparando' | 'hecho';
}

@Injectable({
  providedIn: 'root',
})
export class OrderTotalService {
  orders = signal<OrderedProduct[]>([]);
  confirmedOrders = signal<ConfirmedOrder[]>([]);
  total = computed(() =>
    Number(
      this.orders()
        .reduce((accumulator, order) => accumulator + order.amount, 0)
        .toFixed(2)
    )
  );

  addOrder(order: OrderedProduct) {
    this.orders.update((currentOrders) => [...currentOrders, order]);
  }

  removeOrder(index: number) {
    this.orders.update((currentOrders) =>
      currentOrders.filter((_, currentIndex) => currentIndex !== index)
    );
  }

  resetTotal() {
    this.orders.set([]);
  }

  private generateOrderNumber() {
    return Math.floor(100 + Math.random() * 900);
  }

  constructor(private orderService: OrderService) {}

  confirmCurrentOrder(orderTime: string) {
    const currentTotal = this.total();

    if (currentTotal <= 0) {
      return;
    }

    const orderNumber = this.generateOrderNumber();

    this.confirmedOrders.update((currentOrders) => [
      ...currentOrders,
      {
        orderNumber,
        orderTime,
        total: currentTotal,
        products: this.orders().map((order) => ({ ...order })),
        status: 'preparando',
      },
    ]);

    // Guardar pedido en el backend
    this.orderService
      .createOrder(orderTime, this.orders())
      .then((pedidoId) => {
        console.log('[OrderTotalService] pedido guardado id=', pedidoId);
      })
      .catch((err) => {
        console.error('[OrderTotalService] error guardando pedido:', err);
      });

    this.orders.set([]);
  }
}
