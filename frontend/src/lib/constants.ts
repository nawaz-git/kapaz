export const BRAND = {
  name: "Kapaz",
  wordmark: "KAPAZ",
  tagline: "Small-batch tees with a heritage patch soul.",
  iconPath: "/kapaz-icon-k.svg",
} as const;

export const MAIN_NAVIGATION = [
  { label: "Catalogue", href: "/" },
  { label: "Cart", href: "/cart" },
] as const;

export const ACCOUNT_NAVIGATION = [{ label: "Dashboard", href: "/dashboard" }] as const;

export const AUTH_NAVIGATION = [
  { label: "Sign in", href: "/login" },
  { label: "Register", href: "/register" },
] as const;
