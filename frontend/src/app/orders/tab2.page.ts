import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonText,
  IonCard,
  IonCardHeader,
  IonCardContent,
} from '@ionic/angular/standalone';
import { ConfirmedOrder, OrderTotalService } from '../services/order-total.service';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [
    NgFor,
    NgIf,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonText,
    IonCard,
    IonCardHeader,
    IonCardContent,
  ],
})
export class Tab2Page {
  confirmedOrders = this.orderTotalService.confirmedOrders;

  constructor(
    private orderTotalService: OrderTotalService,
    private router: Router
  ) {}

  getOrderTotalLabel(total: number) {
    return 'Total del pedido: ' + total.toFixed(2).replace('.', ',') + ' €';
  }

  openOrderDetails(order: ConfirmedOrder) {
    this.router.navigate(['/order-details'], {
      state: { order },
    });
  }

}
