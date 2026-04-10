export interface MenuProduct {
  id: number;
  name: string;
  price: string;
  image: string;
  description: string;
  amount: number;
  categoryId: number | null;
  stock?: number;
}
