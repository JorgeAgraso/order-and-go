import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OrderTotalService } from '../services/order-total.service';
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

interface ProductDetails {
  name: string;
  price: string;
  image: string;
  description: string;
  amount: number;
}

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
  product: ProductDetails = {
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
    const productFromState = history.state.product as ProductDetails | undefined;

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
