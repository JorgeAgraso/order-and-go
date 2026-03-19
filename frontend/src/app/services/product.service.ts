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