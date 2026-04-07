import { Component } from '@angular/core';
import { NgFor, NgIf, DecimalPipe } from '@angular/common';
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
  IonBadge,
  IonButton,
  AlertController,
  NavController,
} from '@ionic/angular/standalone';
import { AuthService } from '../services/auth.service';
import { OrderService } from '../services/order.service';

@Component({
  selector: 'app-order-details',
  templateUrl: 'order-details.page.html',
  styleUrls: ['order-details.page.scss'],
  imports: [
    NgFor,
    NgIf,
    DecimalPipe,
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
    IonBadge,
    IonButton,
  ],
})
export class OrderDetailsPage {
  order: any = null;

  constructor(
    private readonly authService: AuthService,
    private readonly orderService: OrderService,
    private readonly alertController: AlertController,
    private readonly navController: NavController
  ) {
    this.order = history.state.order ?? null;
  }

  isCafeteria(): boolean {
    return this.authService.isCafeteria();
  }

  async advanceOrder() {
    if (!this.order) return;
    const nextStatus = this.order.estado === 'PENDIENTE' ? 'EN_PREPARACION' : 'LISTO';
    const updated = await this.orderService.changeOrderStatus(this.order.id, nextStatus);
    if (updated) {
      this.navController.back();
    }
  }

  async cancelOrder() {
    const alert = await this.alertController.create({
      header: 'Cancelar pedido',
      message: '¿Estás seguro de que quieres cancelar este pedido?',
      buttons: [
        { text: 'No', role: 'cancel' },
        {
          text: 'Sí, cancelar',
          role: 'destructive',
          handler: async () => {
            const updated = await this.orderService.changeOrderStatus(this.order.id, 'CANCELADO');
            if (updated) {
              this.navController.back();
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async deliverOrder() {
    if (!this.order) return;
    const updated = await this.orderService.changeOrderStatus(this.order.id, 'ENTREGADO');
    if (updated) {
      this.navController.back();
    }
  }

  getAdvanceLabel(): string {
    if (this.order?.estado === 'PENDIENTE') return 'Preparar';
    if (this.order?.estado === 'EN_PREPARACION') return 'Listo';
    return '';
  }

  getAdvanceColor(): string {
    if (this.order?.estado === 'PENDIENTE') return 'primary';
    if (this.order?.estado === 'EN_PREPARACION') return 'success';
    return 'medium';
  }

  getStatusColor(estado: string): string {
    switch (estado?.toUpperCase()) {
      case 'PENDIENTE': return 'warning';
      case 'EN_PREPARACION': return 'primary';
      case 'LISTO': return 'success';
      case 'ENTREGADO': return 'medium';
      case 'CANCELADO': return 'danger';
      default: return 'medium';
    }
  }

  getStatusLabel(estado: string): string {
    switch (estado?.toUpperCase()) {
      case 'PENDIENTE': return 'Pendiente';
      case 'EN_PREPARACION': return 'Preparando';
      case 'LISTO': return 'Listo';
      case 'ENTREGADO': return 'Entregado';
      case 'CANCELADO': return 'Cancelado';
      default: return estado;
    }
  }
}
