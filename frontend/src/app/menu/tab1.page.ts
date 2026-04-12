import { Component, effect, OnInit, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { filter, pairwise } from 'rxjs/operators';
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
  IonRefresher,
  IonRefresherContent,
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
    IonRefresher,
    IonRefresherContent,
  ],
})
export class Tab1Page implements OnInit {
  @ViewChild(IonContent) private content?: IonContent;

  allProducts: MenuProduct[] = [];
  /** Solo productos de la categoría activa (menos nodos DOM que ocultar con CSS). */
  visibleProducts: MenuProduct[] = [];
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

    // Recargar productos solo al volver de crear/editar producto (evita peticiones al cambiar de pestaña)
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        pairwise(),
        filter(([prev, curr]) => {
          const toMenu = curr.urlAfterRedirects.split('?')[0].startsWith('/tabs/menu');
          const fromProducts = prev.urlAfterRedirects.includes('/products/');
          return toMenu && fromProducts;
        }),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        void this.loadProducts();
      });
  }

  ngOnInit() {
    this.cafeteria = this.authService.isCafeteria();
    void this.refreshMenuData(false);
  }

  private async refreshMenuData(fromRefresh: boolean) {
    if (!fromRefresh) {
      this.loading = true;
      this.cdr.markForCheck();
    }
    try {
      await this.loadCategories();
      await this.loadProducts();
    } finally {
      if (!fromRefresh) {
        this.loading = false;
      }
      this.cdr.markForCheck();
    }
  }

  async doRefresh(event: CustomEvent) {
    await this.refreshMenuData(true);
    (event.target as HTMLIonRefresherElement).complete();
    requestAnimationFrame(() => {
      void this.content?.scrollToTop(0);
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
      this.updateVisibleProducts();
      this.cdr.markForCheck();
    } catch (error) {
      console.error(error);
      this.allProducts = [];
      this.visibleProducts = [];
      this.cdr.markForCheck();
    }
  }

  private updateVisibleProducts() {
    if (this.activeCategory === null) {
      this.visibleProducts = this.allProducts;
    } else {
      this.visibleProducts = this.allProducts.filter(
        (p) => p.categoryId === this.activeCategory
      );
    }
  }

  setCategory(categoryId: number | null) {
    if (this.activeCategory === categoryId) return;
    this.activeCategory = categoryId;
    this.updateVisibleProducts();
    this.cdr.markForCheck();
  }

  private mapProductToMenu(product: Product): MenuProduct {
    return {
      id: product.id,
      name: product.name,
      price: this.formatCurrency(product.price),
      image: product.imageUrl,
      description: product.description,
      amount: product.price,
      stock: product.stock,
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
