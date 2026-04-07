import { Component, effect, OnInit } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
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
  allProducts: MenuProduct[] = [];
  categories: Array<{ id: number; nombre: string }> = [];
  activeCategory: number | null = null; // null = all

  totalAmount = this.orderTotalService.total;
  orderedProducts = this.orderTotalService.orders;
  isOrdersPopupClosed = false;
  selectedOrderTime = '12:15';

  constructor(
    private router: Router,
    private orderTotalService: OrderTotalService,
    private productService: ProductService,
    private authService: AuthService
  ) {
    addIcons({ close, add, fastFood, cafe, pizza, bag, grid });

    effect(() => {
      if (this.totalAmount() > 0) {
        this.isOrdersPopupClosed = false;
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

  isCafeteria(): boolean {
    return this.authService.isCafeteria();
  }

  async ngOnInit() {
    await this.loadCategories();
    await this.loadProducts();
  }

  private async loadCategories() {
    try {
      this.categories = await this.productService.getCategories();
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
      this.applyFilter();
    } catch (error) {
      console.error(error);
      this.allProducts = [];
      this.products = [];
    }
  }

  setCategory(categoryId: number | null) {
    this.activeCategory = categoryId;
    this.applyFilter();
  }

  private applyFilter() {
    if (this.activeCategory === null) {
      this.products = [...this.allProducts];
    } else {
      this.products = this.allProducts.filter((p) => p.categoryId === this.activeCategory);
    }
  }

  getCategoryIcon(nombre: string): string {
    switch (nombre.toLowerCase()) {
      case 'bocadillos': return 'fast-food';
      case 'bebidas': return 'cafe';
      case 'bollería': return 'pizza';
      case 'snacks': return 'bag';
      default: return 'square';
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
