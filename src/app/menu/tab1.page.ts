import { Component, effect } from '@angular/core';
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

interface Product {
  name: string;
  price: string;
  image: string;
  description: string;
  amount: number;
}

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
export class Tab1Page {
  products: Product[] = [
    {
      name: 'Hamburguesa Clásica',
      price: '8,50 €',
      image: 'https://placehold.co/600x400?text=Hamburguesa',
      description: 'Hamburguesa de ternera con queso, lechuga y tomate.',
      amount: 8.5,
    },
    {
      name: 'Pizza Margarita',
      price: '10,00 €',
      image: 'https://placehold.co/600x400?text=Pizza',
      description: 'Pizza artesanal con tomate, mozzarella y albahaca.',
      amount: 10,
    },
    {
      name: 'Ensalada César',
      price: '7,00 €',
      image: 'https://placehold.co/600x400?text=Ensalada',
      description: 'Lechuga fresca con pollo, crutones y salsa césar.',
      amount: 7,
    },
    {
      name: 'Tacos de Pollo',
      price: '9,00 €',
      image: 'https://placehold.co/600x400?text=Tacos',
      description: 'Tres tacos de pollo con cebolla, cilantro y salsa suave.',
      amount: 9,
    },
    {
      name: 'Pasta Carbonara',
      price: '11,50 €',
      image: 'https://placehold.co/600x400?text=Pasta',
      description: 'Pasta al dente con salsa carbonara cremosa y parmesano.',
      amount: 11.5,
    },
    {
      name: 'Sopa de Tomate',
      price: '6,20 €',
      image: 'https://placehold.co/600x400?text=Sopa',
      description: 'Sopa casera de tomate con albahaca y toque de aceite de oliva.',
      amount: 6.2,
    },
    {
      name: 'Sandwich Club',
      price: '8,90 €',
      image: 'https://placehold.co/600x400?text=Sandwich',
      description: 'Sandwich triple con pollo, bacon, tomate y mayonesa.',
      amount: 8.9,
    },
    {
      name: 'Burrito Veggie',
      price: '9,80 €',
      image: 'https://placehold.co/600x400?text=Burrito',
      description: 'Burrito de verduras salteadas, arroz y frijoles negros.',
      amount: 9.8,
    },
    {
      name: 'Salmón a la Plancha',
      price: '14,00 €',
      image: 'https://placehold.co/600x400?text=Salmon',
      description: 'Filete de salmón con guarnición de verduras al vapor.',
      amount: 14,
    },
    {
      name: 'Cheesecake',
      price: '5,50 €',
      image: 'https://placehold.co/600x400?text=Postre',
      description: 'Tarta de queso cremosa con base de galleta y frutos rojos.',
      amount: 5.5,
    },
  ];

  totalAmount = this.orderTotalService.total;
  orderedProducts = this.orderTotalService.orders;
  isOrdersPopupClosed = false;
  selectedOrderTime = '12:15';

  constructor(
    private router: Router,
    private orderTotalService: OrderTotalService
  ) {
    addIcons({ close });

    effect(() => {
      if (this.totalAmount() > 0) {
        this.isOrdersPopupClosed = false;
      }
    });
  }

  openDetails(product: Product) {
    this.router.navigate(['/details'], {
      state: { product },
    });
  }

  orderProductFromMenu(event: Event, product: Product) {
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
