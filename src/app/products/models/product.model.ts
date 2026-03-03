export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  categoryId: number | null;
  stock: number;
  available: boolean;
  imageUrl: string;
  createdAt: string;
}
