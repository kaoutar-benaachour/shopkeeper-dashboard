import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

import { initialProducts, mockSales, type Product, type Sale } from "@/data/shop-data";

type ShopDataContextValue = {
  products: Product[];
  sales: Sale[];
  setProducts: Dispatch<SetStateAction<Product[]>>;
  addSale: (productId: string, quantity: number) => Sale | null;
};

const ShopDataContext = createContext<ShopDataContextValue | null>(null);

export function ShopDataProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [sales, setSales] = useState<Sale[]>(mockSales);

  const addSale = (productId: string, quantity: number): Sale | null => {
    const product = products.find((item) => item.id === productId);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) return null;

    const sale: Sale = {
      id: `SAL-${Date.now()}`,
      date: new Date().toISOString(),
      productId: product.id,
      productName: product.name,
      quantity,
      total: product.price * quantity,
      customer: "Walk-in customer",
    };

    setProducts((current) => current.map((item) => item.id === product.id ? { ...item, stock: item.stock - quantity } : item));
    setSales((current) => [sale, ...current]);
    return sale;
  };

  return (
    <ShopDataContext.Provider value={{ products, sales, setProducts, addSale }}>
      {children}
    </ShopDataContext.Provider>
  );
}

export function useShopData() {
  const context = useContext(ShopDataContext);
  if (!context) throw new Error("useShopData must be used inside ShopDataProvider");
  return context;
}