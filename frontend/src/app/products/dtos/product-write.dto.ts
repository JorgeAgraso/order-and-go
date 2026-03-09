export interface CreateProductDto {
  nombre: string;
  descripcion?: string | null;
  precio: number;
  categoria_id?: number | null;
  stock_actual?: number;
  disponible?: boolean;
  imagen_url?: string | null;
}

export type UpdateProductDto = Partial<CreateProductDto>;
