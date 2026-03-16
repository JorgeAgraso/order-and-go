import { Component, effect, OnInit, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { addIcons } from 'ionicons';
import { add, close } from 'ionicons/icons';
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
  IonButtons,
} from '@ionic/angular/standalone';
import { OrderTotalService } from '../services/order-total.service';
import { ProductService } from '../services/product.service';
import { AuthService } from '../services/auth.service';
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
    IonButtons,
  ],
})
export class Tab1Page implements OnInit {
  products: MenuProduct[] = [];

  canSeeEmployeeAddButton = signal(false);
  employeeAccessKnown = signal(false);

  private employeeAccessCheckToken = 0;

  private productsLoadToken = 0;
  private productsLoadInFlight = false;
  private lastProductsLoadAt = 0;

  totalAmount = this.orderTotalService.total;
  orderedProducts = this.orderTotalService.orders;
  isOrdersPopupClosed = false;
  selectedOrderTime = '12:15';

  constructor(
    private readonly router: Router,
    private readonly orderTotalService: OrderTotalService,
    private readonly productService: ProductService,
    private readonly authService: AuthService
  ) {
    addIcons({ close, add });

    effect(() => {
      if (this.totalAmount() > 0) {
        this.isOrdersPopupClosed = false;
      }
    });

    effect(() => {
      // Re-check role whenever the logged-in user changes.
      const userId = this.authService.userId();
      const email = this.authService.userEmail();

      if (!userId && !email) {
        this.canSeeEmployeeAddButton.set(false);
        this.employeeAccessKnown.set(false);
        return;
      }

      void this.loadEmployeeAccess();
    });

    // Ionic Tabs can keep this page alive; reload products when route becomes active again.
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        filter((event) => event.urlAfterRedirects.startsWith('/tabs/menu'))
      )
      .subscribe(() => {
        void this.requestProductsReload();
      });
  }

  ngOnInit() {
    void this.requestProductsReload();
    void this.loadEmployeeAccess();
  }

  ionViewWillEnter() {
    void this.requestProductsReload();
    void this.loadEmployeeAccess();
  }

  trackByProductId(_index: number, product: MenuProduct) {
    return product.id;
  }

  private async requestProductsReload() {
    const now = Date.now();
    if (this.productsLoadInFlight) {
      return;
    }

    // Prevent back-to-back reloads that cause ion-img to re-initialize and flicker.
    if (now - this.lastProductsLoadAt < 200) {
      return;
    }

    this.lastProductsLoadAt = now;
    this.productsLoadInFlight = true;
    const token = ++this.productsLoadToken;

    try {
      const products = await this.productService.getProducts({
        onlyAvailable: true,
      });

      if (token !== this.productsLoadToken) {
        return;
      }

      this.products = products.map((product) => this.mapProductToMenu(product));
    } catch (error) {
      console.error(error);
      this.products = [];
    } finally {
      if (token === this.productsLoadToken) {
        this.productsLoadInFlight = false;
      }
    }
  }

  goToNewProduct() {
    this.router.navigate(['/products/new']);
  }

  private async loadEmployeeAccess() {
    const token = ++this.employeeAccessCheckToken;
    const identitySnapshot = {
      userId: this.authService.userId() ?? null,
      email: (this.authService.userEmail() ?? '').trim() || null,
    };

    try {
      // If we already have a role in memory, reflect it immediately to avoid UI flicker.
      const existingRole = this.authService.userRole();
      if (existingRole) {
        this.canSeeEmployeeAddButton.set(existingRole === 'EMPLEADO');
        this.employeeAccessKnown.set(true);
        return;
      }

      this.employeeAccessKnown.set(false);

      if (!identitySnapshot.userId && !identitySnapshot.email) {
        return;
      }

      // Ensure role is up-to-date for the current identity.
      await this.authService.refreshUserRole(identitySnapshot.email);
      const role = this.authService.userRole();
      const isEmpleado = role === 'EMPLEADO';

      // If the logged-in user changed while we awaited, ignore this stale result.
      if (token !== this.employeeAccessCheckToken) {
        return;
      }

      const currentUserId = this.authService.userId() ?? null;
      const currentEmail = (this.authService.userEmail() ?? '').trim() || null;
      if (currentUserId !== identitySnapshot.userId || currentEmail !== identitySnapshot.email) {
        return;
      }

      this.canSeeEmployeeAddButton.set(isEmpleado);
      this.employeeAccessKnown.set(role !== null);
    } catch (error) {
      console.error('[Tab1Page] error comprobando rol:', error);
      this.canSeeEmployeeAddButton.set(false);
      this.employeeAccessKnown.set(false);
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

  editProductFromMenu(event: Event, product: MenuProduct) {
    event.stopPropagation();
    this.router.navigate([`/products/${product.id}/edit`]);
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
