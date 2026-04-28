import { createApiError } from "./utils";
import type {
  ApiError,
  ApiResult,
  AuthPayload,
  BackendFailure,
  BackendSuccess,
  CartItemInput,
  CartPayload,
  CurrentUserPayload,
  LoginInput,
  ProductInput,
  ProductListPayload,
  ProductListQuery,
  ProductPayload,
  ProductsPayload,
  RegisterInput,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:3001";

let accessToken: string | null = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

function buildUrl(path: string, query?: Record<string, string | number | undefined>) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

function parseBackendError(body: unknown, status: number): ApiError {
  const failure = body as Partial<BackendFailure>;

  return createApiError(
    failure.error?.code,
    failure.error?.message,
    status,
  );
}

async function parseJson(response: Response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & {
    query?: Record<string, string | number | undefined>;
    token?: string | null;
  } = {},
): Promise<ApiResult<T>> {
  const { query, token = accessToken, headers, body, ...requestOptions } = options;
  const requestHeaders = new Headers(headers);

  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (token && !requestHeaders.has("Authorization")) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  try {
    const response = await fetch(buildUrl(path, query), {
      ...requestOptions,
      body,
      headers: requestHeaders,
      credentials: "include",
    });
    const payload = await parseJson(response);

    if (!response.ok) {
      return {
        ok: false,
        error: parseBackendError(payload, response.status),
      };
    }

    return {
      ok: true,
      data: (payload as BackendSuccess<T>).data,
    };
  } catch {
    return {
      ok: false,
      error: createApiError(
        "NETWORK_ERROR",
        "Could not reach the Kapaz server. Please try again.",
      ),
    };
  }
}

function jsonBody(input: unknown) {
  return JSON.stringify(input);
}

export const authApi = {
  register(input: RegisterInput) {
    return apiRequest<AuthPayload>("/api/auth/register", {
      method: "POST",
      body: jsonBody(input),
    });
  },
  login(input: LoginInput) {
    return apiRequest<AuthPayload>("/api/auth/login", {
      method: "POST",
      body: jsonBody(input),
    });
  },
  refresh() {
    return apiRequest<AuthPayload>("/api/auth/refresh", {
      method: "POST",
      token: null,
    });
  },
  logout() {
    return apiRequest<Record<string, never>>("/api/auth/logout", {
      method: "POST",
    });
  },
  me() {
    return apiRequest<CurrentUserPayload>("/api/auth/me");
  },
};

export const productApi = {
  list(query: ProductListQuery = {}) {
    return apiRequest<ProductListPayload>("/api/products", { query });
  },
  mine() {
    return apiRequest<ProductsPayload>("/api/products/mine");
  },
  get(id: string) {
    return apiRequest<ProductPayload>(`/api/products/${id}`);
  },
  create(input: ProductInput) {
    return apiRequest<ProductPayload>("/api/products", {
      method: "POST",
      body: jsonBody(input),
    });
  },
  remove(id: string) {
    return apiRequest<Record<string, never>>(`/api/products/${id}`, {
      method: "DELETE",
    });
  },
};

export const cartApi = {
  get() {
    return apiRequest<CartPayload>("/api/cart");
  },
  setItem(input: CartItemInput) {
    return apiRequest<CartPayload>("/api/cart/items", {
      method: "POST",
      body: jsonBody(input),
    });
  },
  removeItem(productId: string) {
    return apiRequest<CartPayload>(`/api/cart/items/${productId}`, {
      method: "DELETE",
    });
  },
};
