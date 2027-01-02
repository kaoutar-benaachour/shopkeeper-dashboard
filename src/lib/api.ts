const API_BASE_URL = import.meta.env["VITE_API_BASE_URL"]?.replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Sent on window when the API rejects the saved token, e.g. because it expired.
export const SESSION_EXPIRED_EVENT = "shop-session-expired";

type RequestOptions = RequestInit & {
  // undefined: read the saved token; null: explicitly send no token
  token?: string | null;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL is not set.");
  }

  const { token: tokenOverride, ...requestOptions } = options;
  const token =
    tokenOverride === undefined && typeof window !== "undefined"
      ? window.localStorage.getItem("shop-token")
      : tokenOverride;

  const headers = new Headers(requestOptions.headers);
  headers.set("Accept", "application/json");

  // FormData needs a special Content-Type with a boundary.
  // Let the browser set it; setting it manually can break the upload.
  const isFormData = typeof FormData !== "undefined" && requestOptions.body instanceof FormData;

  if (isFormData) {
    headers.delete("Content-Type");
  } else if (requestOptions.body && !headers.has("Content-Type")) {
    // Other request bodies in this app are JSON.
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...requestOptions,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Ignore late replies to an older token if the user has signed in again.
    if (
      response.status === 401 &&
      token &&
      typeof window !== "undefined" &&
      window.localStorage.getItem("shop-token") === token
    ) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    throw new ApiError(
      result.message ?? `Request failed (${response.status})`,
      response.status,
      result.errors,
    );
  }

  return result as T;
}

type LaravelPage<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  next_page_url: string | null;
};

export async function getAllPages<T>(path: string): Promise<T[]> {
  const records: T[] = [];
  let page = 1;
  let lastPage = 1;

  do {
    const separator = path.includes("?") ? "&" : "?";
    const result = await apiRequest<LaravelPage<T>>(`${path}${separator}page=${page}`);

    records.push(...result.data);
    lastPage = result.last_page;
    page += 1;
  } while (page <= lastPage);

  return records;
}
