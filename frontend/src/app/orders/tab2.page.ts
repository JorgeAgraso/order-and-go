import { Component, OnInit, ViewChild } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonText,
  IonList,
  IonItem,
  IonLabel,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonBadge,
  IonRefresher,
  IonRefresherContent,
  IonAccordionGroup,
  IonAccordion,
  IonSpinner,
  AlertController,
} from '@ionic/angular/standalone';
import { AuthService } from '../services/auth.service';
import { OrderService } from '../services/order.service';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonText,
    IonList,
    IonItem,
    IonLabel,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonBadge,
    IonRefresher,
    IonRefresherContent,
    IonAccordionGroup,
    IonAccordion,
    IonSpinner,
  ],
})
export class Tab2Page implements OnInit {
  @ViewChild(IonContent) private content?: IonContent;

  allOrders: any[] = [];
  isLoading = false;
  activeFilter: 'PENDIENTE' | 'EN_PREPARACION' | 'LISTO' = 'PENDIENTE';
  private readonly autoCloseTimers = new Map<IonItemSliding, ReturnType<typeof setTimeout>>();

  constructor(
    private readonly authService: AuthService,
    private readonly orderService: OrderService,
    private readonly router: Router,
    private readonly alertController: AlertController
  ) {}


  ngOnInit() {
    this.loadOrders();
  }

  isCafeteria(): boolean {
    return this.authService.isCafeteria();
  }


  // ionViewWillEnter removed to avoid reloading orders every time the tab is entered

  async loadOrders(fromRefresh = false) {
    if (!fromRefresh) {
      this.isLoading = true;
    }
    try {
      if (this.isCafeteria()) {
        this.allOrders = await this.orderService.getPendingOrders();
      } else {
        this.allOrders = await this.orderService.getMyOrders();
      }
    } catch (error) {
      console.error('Error cargando pedidos:', error);
      this.allOrders = [];
    } finally {
      if (!fromRefresh) {
        this.isLoading = false;
      }
    }
  }

  get filteredOrders(): any[] {
    if (!this.isCafeteria()) {
      return this.allOrders;
    }
    return this.allOrders.filter((o) => o.estado === this.activeFilter);
  }

  get activeOrders(): any[] {
    return this.allOrders.filter((o) =>
      ['PENDIENTE', 'EN_PREPARACION', 'LISTO'].includes(o.estado)
    );
  }

  get historyOrders(): any[] {
    return this.allOrders.filter((o) =>
      ['ENTREGADO', 'CANCELADO'].includes(o.estado)
    );
  }

  getCount(estado: string): number {
    return this.allOrders.filter((o) => o.estado === estado).length;
  }

  setFilter(filter: 'PENDIENTE' | 'EN_PREPARACION' | 'LISTO') {
    this.activeFilter = filter;
  }

  async doRefresh(event: CustomEvent) {
    await this.loadOrders(true);
    (event.target as HTMLIonRefresherElement).complete();
    requestAnimationFrame(() => {
      void this.content?.scrollToTop(0);
    });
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

  openOrderDetails(order: any) {
    this.router.navigate(['/order-details'], {
      state: { order },
    });
  }

  getSwipeLabel(order: any): string {
    if (order.estado === 'PENDIENTE') return 'Preparar';
    if (order.estado === 'EN_PREPARACION') return 'Listo';
    return '';
  }

  getSwipeColor(order: any): string {
    if (order.estado === 'PENDIENTE') return 'primary';
    if (order.estado === 'EN_PREPARACION') return 'success';
    return 'medium';
  }

  canAdvance(order: any): boolean {
    return order.estado === 'PENDIENTE' || order.estado === 'EN_PREPARACION';
  }

  getRemoveLabel(order: any): string {
    return order.estado === 'LISTO' ? 'Entregar' : 'Cancelar';
  }

  async removeOrder(order: any, slidingItem: IonItemSliding) {
    this.clearAutoClose(slidingItem);
    await slidingItem.close();

    if (order.estado === 'LISTO') {
      const updated = await this.orderService.changeOrderStatus(order.id, 'ENTREGADO');
      if (updated) {
        await this.animateRemove(slidingItem);
        this.allOrders = this.allOrders.filter((o) => o.id !== order.id);
      }
    } else {
      const alert = await this.alertController.create({
        header: 'Cancelar pedido',
        message: '¿Estás seguro de que quieres cancelar este pedido?',
        buttons: [
          { text: 'No', role: 'cancel' },
          {
            text: 'Sí, cancelar',
            role: 'destructive',
            handler: async () => {
              const updated = await this.orderService.changeOrderStatus(order.id, 'CANCELADO');
              if (updated) {
                await this.animateRemove(slidingItem);
                this.allOrders = this.allOrders.filter((o) => o.id !== order.id);
              }
            },
          },
        ],
      });
      await alert.present();
    }
  }

  private animateRemove(slidingItem: IonItemSliding): Promise<void> {
    return new Promise((resolve) => {
      const el = (slidingItem as any).el ?? slidingItem;
      el.style.transition = 'opacity 300ms ease, max-height 300ms ease, margin 300ms ease, padding 300ms ease';
      el.style.overflow = 'hidden';
      el.style.maxHeight = el.offsetHeight + 'px';
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      el.offsetHeight;
      el.style.opacity = '0';
      el.style.maxHeight = '0';
      el.style.margin = '0';
      el.style.padding = '0';
      setTimeout(() => resolve(), 320);
    });
  }

  async advanceOrder(order: any, slidingItem: IonItemSliding) {
    this.clearAutoClose(slidingItem);
    await slidingItem.close();
    const nextStatus = order.estado === 'PENDIENTE' ? 'EN_PREPARACION' : 'LISTO';
    const updated = await this.orderService.changeOrderStatus(order.id, nextStatus);
    if (updated) {
      order.estado = nextStatus;
    }
  }

  onSlideDrag(slidingItem: IonItemSliding) {
    this.clearAutoClose(slidingItem);
    slidingItem.getSlidingRatio().then((ratio) => {
      if (ratio !== 0) {
        const timer = setTimeout(() => {
          slidingItem.close();
          this.autoCloseTimers.delete(slidingItem);
        }, 1000);
        this.autoCloseTimers.set(slidingItem, timer);
      }
    });
  }

  private clearAutoClose(slidingItem: IonItemSliding) {
    const existing = this.autoCloseTimers.get(slidingItem);
    if (existing) {
      clearTimeout(existing);
      this.autoCloseTimers.delete(slidingItem);
    }
  }
}
