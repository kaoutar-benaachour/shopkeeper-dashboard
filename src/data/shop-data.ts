export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface Sale {
  id: string;
  date: string;
  productId: string;
  productName: string;
  quantity: number;
  total: number;
  customer: string;
}

export const categoryOptions = [
  "Accessories",
  "Beauty",
  "Home & living",
  "Homeware",
  "Home Fragrance",
  "Pantry",
] as const;
