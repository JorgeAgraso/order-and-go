import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OrderTotalService } from '../services/order-total.service';
import { MenuProduct } from '../products/models/menu-product.model';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonCard,
  IonImg,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonText,
  IonButton,
  IonFooter,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-details',
  templateUrl: 'details.page.html',
  styleUrls: ['details.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonCard,
    IonImg,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonText,
    IonButton,
    IonFooter,
  ],
})
export class DetailsPage {
  product: MenuProduct = {
    id: 0,
    name: '',
    price: '',
    image: 'https://placehold.co/600x400?text=Producto',
    description: '',
    amount: 0,
  };

  constructor(
    private router: Router,
    private orderTotalService: OrderTotalService
  ) {
    const productFromState = history.state.product as MenuProduct | undefined;

    if (productFromState) {
      this.product = productFromState;
    }
  }

  orderProduct() {
    this.orderTotalService.addOrder({
      name: this.product.name,
      amount: this.getProductAmount(),
    });
    this.router.navigate(['/tabs/menu']);
  }

  private getProductAmount() {
    if (this.product.amount > 0) {
      return this.product.amount;
    }

    const parsedPrice = Number(
      this.product.price.replace('€', '').replace(',', '.').trim()
    );

    return Number.isNaN(parsedPrice) ? 0 : parsedPrice;
  }
}
