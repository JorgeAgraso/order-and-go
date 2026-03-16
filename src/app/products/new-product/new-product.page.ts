import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
  selector: 'app-new-product',
  templateUrl: './new-product.page.html',
  styleUrls: ['./new-product.page.scss'],
  standalone: true,
  imports: [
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
export class NewProductPage {
  name = '';
  description = '';
  price = '';
  imageUrl = '';
  stock = '';
  categoryId: number | null | undefined = undefined;

  categories: Array<{ id: number; nombre: string }> = [];

  isSaving = false;

  constructor(
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly productService: ProductService
  ) {}

  async ionViewWillEnter() {
    await this.authService.refreshUserRole();
    const role = this.authService.userRole();
    if (role !== 'EMPLEADO') {
      await this.router.navigateByUrl('/tabs/menu');
      return;
    }

    try {
      this.categories = await this.productService.getCategories({
        onlyActive: true,
      });
    } catch (error) {
      console.error('[NewProductPage] error cargando categorías:', error);
      this.categories = [];
    }
  }

  isFormValid() {
    const nombre = this.name.trim();
    const precio = Number(String(this.price).replace(',', '.'));
    const stock = Number(String(this.stock).replace(',', '.'));
    return (
      Boolean(nombre) &&
      Number.isFinite(precio) &&
      precio > 0 &&
      Number.isFinite(stock) &&
      stock >= 0
    );
  }

  async save() {
    if (this.isSaving || !this.isFormValid()) {
      return;
    }

    this.isSaving = true;
    try {
      const parsedStock = Math.floor(Number(String(this.stock).replace(',', '.')));
      const payload = {
        nombre: this.name.trim(),
        descripcion: this.description.trim() || null,
        precio: Number(String(this.price).replace(',', '.')),
        imagen_url: this.imageUrl.trim() || null,
        categoria_id: this.categoryId ?? null,
        stock_actual: Number.isFinite(parsedStock) && parsedStock >= 0 ? parsedStock : 0,
        disponible: true,
      };

      await this.productService.createProduct(payload);
      await this.router.navigateByUrl('/tabs/menu');
    } catch (error) {
      console.error('[NewProductPage] error creando producto:', error);
    } finally {
      this.isSaving = false;
    }
  }
}
