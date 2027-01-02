import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import type { Product, Sale } from "@/data/shop-data";
import type { ApiProfile, ApiShopSettings, DashboardData } from "@/lib/shop-api";
import { ApiError, apiRequest, SESSION_EXPIRED_EVENT } from "@/lib/api";
import {
  createProduct,
  createSale,
  deleteProduct as deleteProductRequest,
  fetchDashboardData,
  fetchProducts,
  fetchProfile,
  fetchShopSettings,
  updateProduct as updateProductRequest,
} from "@/lib/shop-api";

type ShopDataContextValue = {
  products: Product[];
  sales: Sale[];
  loading: boolean;
  loadError: string | null;
  setProducts: Dispatch<SetStateAction<Product[]>>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  addSale: (productId: string, quantity: number, customerName: string) => Promise<Sale>;
  addProduct: (product: Omit<Product, "id">) => Promise<Product>;
  updateProduct: (id: string, product: Omit<Product, "id">) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  dashboardData: DashboardData | null;
  salesChartData: SalesChartPoint[];
  profile: ApiProfile | null;
  setProfile: Dispatch<SetStateAction<ApiProfile | null>>;
  shopSettings: ApiShopSettings | null;
  setShopSettings: Dispatch<SetStateAction<ApiShopSettings | null>>;
  authReady: boolean;
  isAuthenticated: boolean;
};

type SalesChartPoint = {
  date: string;
  sales: number;
};

const ShopDataContext = createContext<ShopDataContextValue | null>(null);

export function ShopDataProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const salesChartData = dashboardData?.chartData ?? [];
  const [profile, setProfile] = useState<ApiProfile | null>(null);
  const [shopSettings, setShopSettings] = useState<ApiShopSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [token, setToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Read any token saved by a previous login.
  useEffect(() => {
    setToken(window.localStorage.getItem("shop-token"));
    setAuthReady(true);
  }, []);

  // Return to the login page when any request finds that the token has expired.
  useEffect(() => {
    function endSession() {
      window.localStorage.removeItem("shop-token");
      setToken(null);
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, endSession);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, endSession);
  }, []);

  // Fetch shop data after we know a token is available.
  useEffect(() => {
    if (!authReady) return;

    if (!token) {
      setProducts([]);
      setSales([]);
      setDashboardData(null);
      setProfile(null);
      setShopSettings(null);
      setLoadError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setLoadError(null);

      try {
        const [loadedProducts, loadedDashboard, loadedProfile, loadedShopSettings] =
          await Promise.all([
            fetchProducts(),
            fetchDashboardData(),
            fetchProfile(),
            fetchShopSettings(),
          ]);

        if (!cancelled) {
          setProducts(loadedProducts);
          setSales(loadedDashboard.latestSales);
          setDashboardData(loadedDashboard);
          setProfile(loadedProfile);
          setShopSettings(loadedShopSettings);
        }
      } catch (error) {
        if (!cancelled) {
          if (error instanceof ApiError && error.status === 401) {
            window.localStorage.removeItem("shop-token");
            setToken(null);
          }

          setLoadError(error instanceof Error ? error.message : "Could not load shop data.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [authReady, token]);

  async function signIn(email: string, password: string) {
    const result = await apiRequest<{ token: string }>("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      token: null,
    });

    window.localStorage.setItem("shop-token", result.token);
    setToken(result.token);
  }

  async function signOut() {
    try {
      await apiRequest("/logout", {
        method: "POST",
      });
    } finally {
      // Clear the browser's token even if Laravel's logout request fails.
      window.localStorage.removeItem("shop-token");
      setToken(null);
    }
  }

  async function withAuthenticatedRequest<T>(request: () => Promise<T>): Promise<T> {
    try {
      return await request();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        window.localStorage.removeItem("shop-token");
        setToken(null);
      }

      throw error;
    }
  }

  async function addProduct(product: Omit<Product, "id">): Promise<Product> {
    const savedProduct = await withAuthenticatedRequest(() => createProduct(product));

    // Add Laravel's saved product, including its real database ID.
    setProducts((current) => [savedProduct, ...current]);

    return savedProduct;
  }

  async function updateProduct(id: string, product: Omit<Product, "id">): Promise<Product> {
    const savedProduct = await withAuthenticatedRequest(() => updateProductRequest(id, product));
    setProducts((current) => current.map((item) => (item.id === id ? savedProduct : item)));

    return savedProduct;
  }

  async function deleteProduct(id: string): Promise<void> {
    // Wait for Laravel to confirm deletion before removing it from the UI.
    await withAuthenticatedRequest(() => deleteProductRequest(id));

    setProducts((current) => current.filter((item) => item.id !== id));
  }

  const addSale = async (
    productId: string,
    quantity: number,
    customerName: string,
  ): Promise<Sale> => {
    // Laravel validates the customer name, checks stock, and calculates the total.
    const sale = await withAuthenticatedRequest(() =>
      createSale(productId, quantity, customerName),
    );
    // Only update the UI after Laravel confirms the sale was created.
    setProducts((current) =>
      current.map((product) =>
        product.id === productId ? { ...product, stock: product.stock - quantity } : product,
      ),
    );

    setSales((current) => [sale, ...current].slice(0, 5));
    try {
      const refreshedDashboard = await withAuthenticatedRequest(() => fetchDashboardData());
      setDashboardData(refreshedDashboard);
      setSales(refreshedDashboard.latestSales);
    } catch {
      // The sale was already saved; do not report it as failed if only this refresh failed.
      setLoadError(
        "Sale saved, but the dashboard could not refresh. Reload to update the summary.",
      );
    }

    return sale;
  };

  return (
    <ShopDataContext.Provider
      value={{
        products,
        sales,
        loading,
        loadError,
        setProducts,
        signIn,
        signOut,
        addProduct,
        updateProduct,
        deleteProduct,
        addSale,
        dashboardData,
        salesChartData,
        profile,
        setProfile,
        shopSettings,
        setShopSettings,
        authReady,
        isAuthenticated: authReady && Boolean(token),
      }}
    >
      {children}
    </ShopDataContext.Provider>
  );
}

export function useShopData() {
  const context = useContext(ShopDataContext);

  if (!context) {
    throw new Error("useShopData must be used inside ShopDataProvider");
  }

  return context;
}
