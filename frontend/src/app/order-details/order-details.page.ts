import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonText,
  IonFooter,
  IonButtons,
  IonBackButton,
} from '@ionic/angular/standalone';
import { ConfirmedOrder, OrderTotalService } from '../services/order-total.service';

@Component({
  selector: 'app-order-details',
  templateUrl: 'order-details.page.html',
  styleUrls: ['order-details.page.scss'],
  imports: [
    NgFor,
    NgIf,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonText,
    IonFooter,
    IonButtons,
    IonBackButton,
  ],
})
export class OrderDetailsPage {
  private selectedOrderNumber: number | null = null;

  constructor(private orderTotalService: OrderTotalService) {
    const orderFromState = history.state.order as ConfirmedOrder | undefined;

    this.selectedOrderNumber = orderFromState?.orderNumber ?? null;
  }

  get order(): ConfirmedOrder | null {
    if (this.selectedOrderNumber === null) {
      return null;
    }

    return (
      this.orderTotalService
        .confirmedOrders()
        .find((order) => order.orderNumber === this.selectedOrderNumber) ?? null
    );
  }

  getProductAmountLabel(amount: number) {
    return amount.toFixed(2).replace('.', ',') + ' €';
  }

  getOrderTotalLabel() {
    if (!this.order) {
      return '';
    }

    const orderTotal =
      typeof this.order.total === 'number' && !Number.isNaN(this.order.total)
        ? this.order.total
        : this.order.products.reduce(
            (accumulator, product) => accumulator + product.amount,
            0
          );

    return orderTotal.toFixed(2).replace('.', ',') + ' €';
  }
}
