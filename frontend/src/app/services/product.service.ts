import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';
import { Product } from '../products/models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  constructor(private apiService: ApiService) {}

  async getProducts(options?: { onlyAvailable?: boolean }): Promise<Product[]> {
    try {
      const data = await firstValueFrom(this.apiService.getProductos());
      
      return (data || []).map((product: any) => this.mapToProduct(product));
    } catch (error) {
      console.error('Error al obtener productos:', error);
      throw new Error('Error al obtener productos');
    }
  }

  async getProductById(productId: number): Promise<Product | null> {
    try {
      const data = await firstValueFrom(this.apiService.getProductoById(productId));
      
      return data ? this.mapToProduct(data) : null;
    } catch (error) {
      console.error(`Error al obtener producto ${productId}:`, error);
      return null;
    }
  }

  async searchProducts(nombre: string): Promise<Product[]> {
    try {
      const data = await firstValueFrom(this.apiService.buscarProductos(nombre));
      
      return (data || []).map((product: any) => this.mapToProduct(product));
    } catch (error) {
      console.error('Error al buscar productos:', error);
      return [];
    }
  }

  async getCategories(options?: { onlyActive?: boolean }): Promise<Array<{ id: number; nombre: string }>> {
    try {
      const data = await firstValueFrom(this.apiService.getCategorias());
      return (data || []).map((cat: any) => ({
        id: cat.id,
        nombre: cat.nombre,
      }));
    } catch (error) {
      console.error('Error al obtener categorías:', error);
      return [];
    }
  }

  async createProduct(payload: {
    nombre: string;
    descripcion?: string | null;
    precio: number;
    categoria?: { id: number } | null;
    stockActual?: number;
    disponible?: boolean;
    imagenUrl?: string | null;
  }): Promise<Product> {
    const data = await firstValueFrom(this.apiService.crearProducto(payload));
    return this.mapToProduct(data);
  }

  async updateProduct(productId: number, payload: {
    nombre?: string;
    descripcion?: string | null;
    precio?: number;
    categoria?: { id: number } | null;
    stockActual?: number;
    disponible?: boolean;
    imagenUrl?: string | null;
  }): Promise<Product> {
    const data = await firstValueFrom(this.apiService.actualizarProducto(productId, payload));
    return this.mapToProduct(data);
  }

  async deleteProduct(productId: number): Promise<void> {
    await firstValueFrom(this.apiService.eliminarProducto(productId));
  }

  private mapToProduct(dto: any): Product {
    return {
      id: dto.id,
      name: dto.nombre,
      description: dto.descripcion || '',
      price: Number(dto.precio),
      categoryId: dto.categoria?.id || null,
      stock: dto.stockActual,
      available: dto.disponible,
      imageUrl: dto.imagenUrl || 'https://placehold.co/600x400?text=Producto',
      createdAt: dto.fechaCreacion,
    };
  }
}