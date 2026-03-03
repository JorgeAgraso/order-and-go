import { Component, effect, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { close } from 'ionicons/icons';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonCardTitle,
  IonCardSubtitle,
  IonImg,
  IonButton,
  IonFooter,
  IonText,
  IonList,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonIcon,
} from '@ionic/angular/standalone';
import { OrderTotalService } from '../services/order-total.service';
import { ProductService } from '../services/product.service';
import { MenuProduct } from '../products/models/menu-product.model';
import { Product } from '../products/models/product.model';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [
    NgFor,
    NgIf,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonCardTitle,
    IonCardSubtitle,
    IonImg,
    IonButton,
    IonFooter,
    IonText,
    IonList,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonIcon,
  ],
})
export class Tab1Page implements OnInit {
  products: MenuProduct[] = [];

  totalAmount = this.orderTotalService.total;
  orderedProducts = this.orderTotalService.orders;
  isOrdersPopupClosed = false;
  selectedOrderTime = '12:15';

  constructor(
    private router: Router,
    private orderTotalService: OrderTotalService,
    private productService: ProductService
  ) {
    addIcons({ close });

    effect(() => {
      if (this.totalAmount() > 0) {
        this.isOrdersPopupClosed = false;
      }
    });
  }

  async ngOnInit() {
    await this.loadProducts();
  }

  private async loadProducts() {
    try {
      const products = await this.productService.getProducts({
        onlyAvailable: true,
      });
      this.products = products.map((product) => this.mapProductToMenu(product));
    } catch (error) {
      console.error(error);
      this.products = [];
    }
  }

  private mapProductToMenu(product: Product): MenuProduct {
    return {
      id: product.id,
      name: product.name,
      price: this.formatCurrency(product.price),
      image: product.imageUrl,
      description: product.description,
      amount: product.price,
    };
  }

  private formatCurrency(value: number) {
    return value.toFixed(2).replace('.', ',') + ' €';
  }

  openDetails(product: MenuProduct) {
    this.router.navigate(['/details'], {
      state: { product },
    });
  }

  orderProductFromMenu(event: Event, product: MenuProduct) {
    event.stopPropagation();
    this.orderTotalService.addOrder({
      name: product.name,
      amount: product.amount,
    });
  }

  getTotalLabel() {
    return this.totalAmount().toFixed(2).replace('.', ',') + ' €';
  }

  goToOrders() {
    this.orderTotalService.confirmCurrentOrder(this.selectedOrderTime);
    this.router.navigate(['/tabs/orders']);
  }

  removeOrder(index: number) {
    this.orderTotalService.removeOrder(index);
  }

  getOrderAmountLabel(amount: number) {
    return amount.toFixed(2).replace('.', ',') + ' €';
  }

  closeOrdersPopup() {
    this.isOrdersPopupClosed = true;
    this.orderTotalService.resetTotal();
  }
}
