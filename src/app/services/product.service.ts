import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { ProductRowDto } from '../products/dtos/product-row.dto';
import {
  CreateProductDto,
  UpdateProductDto,
} from '../products/dtos/product-write.dto';
import { Product } from '../products/models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  constructor(private supabaseService: SupabaseService) {}

  async getCategories(options?: { onlyActive?: boolean }): Promise<Array<{ id: number; nombre: string }>> {
    let query = this.supabaseService
      .getClient()
      .from('categorias')
      .select('id,nombre')
      .order('nombre', { ascending: true });

    if (options?.onlyActive) {
      query = query.eq('activo', true);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Error al obtener categorías: ${error.message}`);
    }

    return (data ?? []).map((row) => ({
      id: Number((row as any).id),
      nombre: String((row as any).nombre ?? ''),
    }));
  }

  async getProducts(options?: { onlyAvailable?: boolean }): Promise<Product[]> {
    let query = this.supabaseService
      .getClient()
      .from('productos')
      .select('*')
      .order('id', { ascending: true });

    if (options?.onlyAvailable) {
      query = query.eq('disponible', true);
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Error al obtener productos: ${error.message}`);
    }

    return (data ?? []).map((product) => this.mapRowToProduct(product));
  }

  async getProductById(productId: number): Promise<Product | null> {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('productos')
      .select('*')
      .eq('id', productId)
      .maybeSingle();

    if (error) {
      throw new Error(`Error al obtener producto ${productId}: ${error.message}`);
    }

    return data ? this.mapRowToProduct(data) : null;
  }

  async createProduct(payload: CreateProductDto): Promise<Product> {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('productos')
      .insert(payload)
      .select('*')
      .single();

    if (error) {
      throw new Error(`Error al crear producto: ${error.message}`);
    }

    return this.mapRowToProduct(data);
  }

  async updateProduct(
    productId: number,
    payload: UpdateProductDto
  ): Promise<Product> {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('productos')
      .update(payload)
      .eq('id', productId)
      .select('*')
      .single();

    if (error) {
      throw new Error(`Error al actualizar producto ${productId}: ${error.message}`);
    }

    return this.mapRowToProduct(data);
  }

  async deleteProduct(productId: number): Promise<void> {
    const { error } = await this.supabaseService
      .getClient()
      .from('productos')
      .delete()
      .eq('id', productId);

    if (error) {
      throw new Error(`Error al eliminar producto ${productId}: ${error.message}`);
    }
  }

  private mapRowToProduct(row: ProductRowDto): Product {
    return {
      id: row.id,
      name: row.nombre,
      description: row.descripcion ?? '',
      price: Number(row.precio),
      categoryId: row.categoria_id,
      stock: row.stock_actual,
      available: row.disponible,
      imageUrl: row.imagen_url ?? 'https://placehold.co/600x400?text=Producto',
      createdAt: row.fecha_creacion,
    };
  }
}
