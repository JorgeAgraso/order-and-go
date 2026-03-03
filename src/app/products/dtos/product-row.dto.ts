export interface ProductRowDto {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  categoria_id: number | null;
  stock_actual: number;
  disponible: boolean;
  imagen_url: string | null;
  fecha_creacion: string;
}
