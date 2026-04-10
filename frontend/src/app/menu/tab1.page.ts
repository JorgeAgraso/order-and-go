import { Component, effect, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { addIcons } from 'ionicons';
import { add, close, fastFood, cafe, pizza, bag, grid } from 'ionicons/icons';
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
  IonSpinner,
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
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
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
    // Add spinner
    IonSpinner,
  ],
})
export class Tab1Page implements OnInit {
  allProducts: MenuProduct[] = [];
  categories: Array<{ id: number; nombre: string; icon: string }> = [];
  activeCategory: number | null = null; // null = all
  cafeteria = false;

  totalAmount = this.orderTotalService.total;
  orderedProducts = this.orderTotalService.orders;
  isOrdersPopupClosed = false;
  selectedOrderTime = '12:15';

  loading = true;

  private static readonly CATEGORY_ICONS: Record<string, string> = {
    bocadillos: 'fast-food',
    bebidas: 'cafe',
    'bollería': 'pizza',
    snacks: 'bag',
  };

  constructor(
    private readonly router: Router,
    private readonly orderTotalService: OrderTotalService,
    private readonly productService: ProductService,
    private readonly authService: AuthService,
    private readonly cdr: ChangeDetectorRef
  ) {
    addIcons({ close, add, fastFood, cafe, pizza, bag, grid });

    effect(() => {
      if (this.totalAmount() > 0) {
        this.isOrdersPopupClosed = false;
        this.cdr.markForCheck();
      }
    });

    // Reload products when navigating back to this tab
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        filter((event) => event.urlAfterRedirects.startsWith('/tabs/menu'))
      )
      .subscribe(() => {
        void this.loadProducts();
      });
  }

  ngOnInit() {
    this.cafeteria = this.authService.isCafeteria();
    this.loading = true;
    void this.loadCategories().then(() => this.loadProducts()).finally(() => {
      this.loading = false;
      this.cdr.markForCheck();
    });
  }

  private async loadCategories() {
    try {
      const raw = await this.productService.getCategories();
      this.categories = raw.map((cat) => ({
        ...cat,
        icon: Tab1Page.CATEGORY_ICONS[cat.nombre.toLowerCase()] ?? 'square',
      }));
    } catch (error) {
      console.error(error);
      this.categories = [];
    }
  }

  private async loadProducts() {
    try {
      const products = await this.productService.getProducts({
        onlyAvailable: true,
      });
      this.allProducts = products.map((product) => this.mapProductToMenu(product));
      this.cdr.markForCheck();
    } catch (error) {
      console.error(error);
      this.allProducts = [];
      this.cdr.markForCheck();
    }
  }

  setCategory(categoryId: number | null) {
    if (this.activeCategory === categoryId) return;
    this.activeCategory = categoryId;
  }

  isVisible(product: MenuProduct): boolean {
    return this.activeCategory === null || product.categoryId === this.activeCategory;
  }

  private mapProductToMenu(product: Product): MenuProduct {
    return {
      id: product.id,
      name: product.name,
      price: this.formatCurrency(product.price),
      image: product.imageUrl,
      description: product.description,
      amount: product.price,
      categoryId: product.categoryId,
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
      productId: product.id,
      name: product.name,
      amount: product.amount,
    });
  }

  editProductFromMenu(event: Event, product: MenuProduct) {
    event.stopPropagation();
    this.router.navigate([`/products/${product.id}/edit`]);
  }

  goToNewProduct() {
    this.router.navigate(['/products/new']);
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
