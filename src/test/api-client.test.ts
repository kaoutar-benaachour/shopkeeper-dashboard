import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

function installLocalStorage() {
  const values = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, String(value)),
      removeItem: (key: string) => values.delete(key),
      clear: () => values.clear(),
    },
  });
}

describe("frontend API client", () => {
  beforeEach(() => {
    // Use a predictable fake backend URL and a fake fetch; no server is contacted.
    vi.resetModules();
    vi.stubEnv("VITE_API_BASE_URL", "https://api.example.test/api");
    vi.stubGlobal("fetch", vi.fn());
    installLocalStorage();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    window.localStorage.clear();
  });

  it("adds the saved bearer token and JSON headers to a request", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(jsonResponse({ ok: true }));
    window.localStorage.setItem("shop-token", "test-token-123");

    const { apiRequest } = await import("@/lib/api");
    await apiRequest("/products", {
      method: "POST",
      body: JSON.stringify({ name: "Test Mug" }),
    });

    const [url, options] = fetchMock.mock.calls[0]!;
    const headers = new Headers(options?.headers);

    expect(url).toBe("https://api.example.test/api/products");
    expect(headers.get("Authorization")).toBe("Bearer test-token-123");
    expect(headers.get("Accept")).toBe("application/json");
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("does not send the saved token when a public request opts out of authentication", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(jsonResponse({ message: "Reset link requested." }));
    window.localStorage.setItem("shop-token", "old-token");

    const { sendPasswordResetLink } = await import("@/lib/shop-api");
    await sendPasswordResetLink("owner@example.com");

    const [url, options] = fetchMock.mock.calls[0]!;
    const headers = new Headers(options?.headers);

    expect(url).toBe("https://api.example.test/api/forgot-password");
    expect(headers.has("Authorization")).toBe(false);
    expect(JSON.parse(String(options?.body))).toEqual({ email: "owner@example.com" });
  });

  it("sends product search terms to Laravel and maps the matching products", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(
      jsonResponse({
        data: [
          {
            id: 12,
            name: "Green Tea",
            category: "Pantry",
            price: "45.00",
            stock_quantity: 7,
          },
        ],
        current_page: 1,
        last_page: 1,
      }),
    );

    const { fetchProducts } = await import("@/lib/shop-api");
    const products = await fetchProducts("green tea");

    expect(fetchMock.mock.calls[0]![0]).toBe(
      "https://api.example.test/api/products?search=green+tea&page=1",
    );
    expect(products).toEqual([
      {
        id: "12",
        name: "Green Tea",
        category: "Pantry",
        price: 45,
        stock: 7,
      },
    ]);
  });

  it("sends sales filters to Laravel and maps its paginated response", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(
      jsonResponse({
        data: [
          {
            id: 8,
            product_id: 3,
            customer_name: "Sara",
            quantity: 2,
            total: "25.50",
            created_at: "2026-11-05T10:00:00.000000Z",
            product: {
              id: 3,
              name: "Green Tea",
              category: "Drinks",
              price: "12.75",
              stock_quantity: 4,
            },
          },
        ],
        current_page: 2,
        last_page: 4,
        total: 50,
        filtered_revenue: "625.50",
      }),
    );

    const { fetchSales } = await import("@/lib/shop-api");
    const result = await fetchSales({
      from: "2026-11-01",
      to: "2026-11-30",
      search: "Sara",
      page: 2,
    });

    expect(fetchMock.mock.calls[0]![0]).toBe(
      "https://api.example.test/api/sales?from=2026-11-01&to=2026-11-30&search=Sara&page=2",
    );
    expect(result).toMatchObject({
      currentPage: 2,
      lastPage: 4,
      total: 50,
      filteredRevenue: 625.5,
      data: [
        {
          id: "8",
          productId: "3",
          productName: "Green Tea",
          customer: "Sara",
          quantity: 2,
          total: 25.5,
        },
      ],
    });
  });

  it("sends the customer name when creating a sale and maps the response", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(
      jsonResponse({
        id: 15,
        product_id: 3,
        customer_name: "Amina",
        quantity: 2,
        total: "25.50",
        created_at: "2026-11-05T10:00:00.000000Z",
        product: {
          id: 3,
          name: "Green Tea",
          category: "Drinks",
          price: "12.75",
          stock_quantity: 4,
        },
      }),
    );

    const { createSale } = await import("@/lib/shop-api");
    const sale = await createSale("3", 2, " Amina ");

    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.example.test/api/sales");
    expect(JSON.parse(String(options?.body))).toEqual({
      product_id: 3,
      customer_name: "Amina",
      quantity: 2,
    });
    expect(sale).toMatchObject({
      id: "15",
      customer: "Amina",
      productName: "Green Tea",
      total: 25.5,
    });
  });

  it("converts the reset form confirmation to Laravel's expected field name", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(jsonResponse({ message: "Your password has been reset." }));

    const { resetPassword } = await import("@/lib/shop-api");
    await resetPassword({
      token: "reset-token",
      email: "owner@example.com",
      password: "new-password-123",
      passwordConfirmation: "new-password-123",
    });

    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.example.test/api/reset-password");
    expect(JSON.parse(String(options?.body))).toEqual({
      token: "reset-token",
      email: "owner@example.com",
      password: "new-password-123",
      password_confirmation: "new-password-123",
    });
  });

  it("reports an expired session only for the token that is still saved", async () => {
    vi.mocked(fetch).mockImplementation(async () =>
      jsonResponse({ message: "Unauthenticated." }, 401),
    );
    const { apiRequest, SESSION_EXPIRED_EVENT } = await import("@/lib/api");
    const onExpired = vi.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    window.localStorage.setItem("shop-token", "current-token");

    try {
      await expect(apiRequest("/sales", { token: "old-token" })).rejects.toThrow();
      expect(onExpired).not.toHaveBeenCalled();

      await expect(apiRequest("/sales")).rejects.toThrow();
      expect(onExpired).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
      window.localStorage.removeItem("shop-token");
    }
  });

  it("turns an HTTP error response into an ApiError with Laravel validation details", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          message: "The given data was invalid.",
          errors: { email: ["Enter a valid email address."] },
        },
        422,
      ),
    );

    const { apiRequest, ApiError } = await import("@/lib/api");

    await expect(apiRequest("/login", { method: "POST", token: null })).rejects.toMatchObject({
      name: "ApiError",
      message: "The given data was invalid.",
      status: 422,
      errors: { email: ["Enter a valid email address."] },
    });
    expect(ApiError).toBeDefined();
  });
});
