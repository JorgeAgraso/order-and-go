import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonInput,
  IonItem,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { AuthService } from '../../services/auth.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-edit-product',
  templateUrl: './edit-product.page.html',
  styleUrls: ['./edit-product.page.scss'],
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardContent,
    IonItem,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonButton,
  ],
})
export class EditProductPage {
  isEmpleado = false;
  isLoading = true;
  isSaving = false;

  productId: number | null = null;

  name = '';
  description = '';
  price = '';
  stock = '';
  categoryId: number | null | undefined = undefined;
  imageUrl = '';

  categories: Array<{ id: number; nombre: string }> = [];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly productService: ProductService
  ) {}

  async ionViewWillEnter() {
    this.isLoading = true;

    await this.authService.refreshUserRole();
    this.isEmpleado = this.authService.userRole() === 'EMPLEADO';
    if (!this.isEmpleado) {
      await this.router.navigateByUrl('/tabs/menu');
      return;
    }

    const idParam = this.route.snapshot.paramMap.get('id');
    const productId = idParam ? Number(idParam) : NaN;
    this.productId = Number.isFinite(productId) ? productId : null;
    if (!this.productId) {
      await this.router.navigateByUrl('/tabs/menu');
      return;
    }

    try {
      this.categories = await this.productService.getCategories({ onlyActive: true });
    } catch (error) {
      console.error('[EditProductPage] error cargando categorías:', error);
      this.categories = [];
    }

    try {
      const product = await this.productService.getProductById(this.productId);
      if (!product) {
        await this.router.navigateByUrl('/tabs/menu');
        return;
      }

      this.name = product.name;
      this.description = product.description ?? '';
      this.price = String(product.price).replace('.', ',');
      this.stock = String(product.stock ?? 0);
      this.categoryId = product.categoryId ?? undefined;
      this.imageUrl = product.imageUrl ?? '';
    } catch (error) {
      console.error('[EditProductPage] error cargando producto:', error);
      await this.router.navigateByUrl('/tabs/menu');
      return;
    } finally {
      this.isLoading = false;
    }
  }

  isFormValid() {
    const nombre = this.name.trim();
    const precio = Number(String(this.price).replace(',', '.'));
    const stock = Number(String(this.stock).replace(',', '.'));
    return (
      Boolean(nombre) &&
      Number.isFinite(precio) &&
      precio >= 0 &&
      Number.isFinite(stock) &&
      stock >= 0
    );
  }

  async update() {
    if (!this.productId || this.isSaving || !this.isFormValid()) {
      return;
    }

    this.isSaving = true;
    try {
      const parsedPrice = Number(String(this.price).replace(',', '.'));
      const parsedStock = Math.floor(Number(String(this.stock).replace(',', '.')));

      await this.productService.updateProduct(this.productId, {
        nombre: this.name.trim(),
        descripcion: this.description.trim() || null,
        precio: Number.isFinite(parsedPrice) ? parsedPrice : 0,
        categoria_id: this.categoryId ?? null,
        stock_actual: Number.isFinite(parsedStock) && parsedStock >= 0 ? parsedStock : 0,
        imagen_url: this.imageUrl.trim() || null,
      });

      await this.router.navigateByUrl('/tabs/menu');
    } catch (error) {
      console.error('[EditProductPage] error actualizando producto:', error);
    } finally {
      this.isSaving = false;
    }
  }

  async remove() {
    if (!this.productId || this.isSaving) {
      return;
    }

    this.isSaving = true;
    try {
      await this.productService.deleteProduct(this.productId);
      await this.router.navigateByUrl('/tabs/menu');
    } catch (error) {
      console.error('[EditProductPage] error eliminando producto:', error);
    } finally {
      this.isSaving = false;
    }
  }
}
