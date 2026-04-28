export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "DUPLICATE_PHONE"
  | "STOCK_LIMIT"
  | "SERVER_ERROR"
  | "NETWORK_ERROR"
  | "UNKNOWN_ERROR";

export type ApiError = {
  code: ApiErrorCode;
  message: string;
  status?: number;
};

export type ApiSuccess<T> = {
  ok: true;
  data: T;
};

export type ApiFailure = {
  ok: false;
  error: ApiError;
};

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

export type BackendSuccess<T> = {
  data: T;
};

export type BackendFailure = {
  error: {
    code?: string;
    message?: string;
  };
};

export type User = {
  id: string;
  name: string;
  phone: string;
};

export type AuthPayload = {
  user: User;
  accessToken: string;
};

export type CurrentUserPayload = {
  user: User;
};

export type RegisterInput = {
  name: string;
  phone: string;
  password: string;
};

export type LoginInput = {
  phone: string;
  password: string;
};

export type Product = {
  id: string;
  name: string;
  type: string;
  gender: string;
  colour: string;
  price: number;
  quantity: number;
  imageUrl: string;
  description: string;
  ownerId?: string;
};

export type ProductInput = {
  name: string;
  type: string;
  gender: string;
  colour: string;
  price: number;
  quantity: number;
  imageUrl: string;
  description: string;
};

export type ProductListQuery = {
  search?: string;
  gender?: string;
  colour?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ProductListPayload = {
  products: Product[];
  pagination: Pagination;
};

export type ProductPayload = {
  product: Product;
};

export type ProductsPayload = {
  products: Product[];
};

export type CartProduct = Omit<Product, "ownerId">;

export type CartItem = {
  product: CartProduct;
  quantity: number;
  subtotal: number;
};

export type Cart = {
  items: CartItem[];
  total: number;
};

export type CartPayload = {
  cart: Cart;
};

export type CartItemInput = {
  productId: string;
  quantity: number;
};
