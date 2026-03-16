import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OrderTotalService } from '../services/order-total.service';
import { MenuProduct } from '../products/models/menu-product.model';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';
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
    CommonModule,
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
  isEmpleado = false;
  roleKnown = false;

  product: MenuProduct = {
    id: 0,
    name: '',
    price: '',
    image: 'https://placehold.co/600x400?text=Producto',
    description: '',
    amount: 0,
  };
  private readonly productId: number | null = null;

  constructor(
    private readonly router: Router,
    private readonly orderTotalService: OrderTotalService,
    private readonly authService: AuthService
  ) {
    const existingRole = this.authService.userRole();
    if (existingRole) {
      this.isEmpleado = existingRole === 'EMPLEADO';
      this.roleKnown = true;
    }

    const productFromState = history.state.product as MenuProduct | undefined;

    if (productFromState) {
      this.product = productFromState;
      this.productId = productFromState.id ?? null;
    }
  }

  async ionViewWillEnter() {
    if (!this.roleKnown) {
      await this.authService.refreshUserRole();
      const role = this.authService.userRole();
      this.isEmpleado = role === 'EMPLEADO';
      this.roleKnown = role !== null;
    }
  }

  orderProduct() {
    this.orderTotalService.addOrder({
      name: this.product.name,
      amount: this.getProductAmount(),
    });
    this.router.navigate(['/tabs/menu']);
  }

  editProduct() {
    if (!this.productId) {
      return;
    }
    this.router.navigate([`/products/${this.productId}/edit`]);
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
