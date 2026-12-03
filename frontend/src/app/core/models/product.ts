export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  volume: string;
  description: string;
  image: string;
}

export type ProductInput = Omit<Product, 'id'>;

export const PRODUCT_CATEGORIES = [
  'Догляд за обличчям',
  'Декоративна косметика',
  'Догляд за тілом',
  'Догляд за волоссям'
] as const;