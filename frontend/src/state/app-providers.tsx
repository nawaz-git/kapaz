"use client";

import type { ReactNode } from "react";

import { AuthProvider } from "./auth-store";
import { CartProvider } from "./cart-store";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>{children}</CartProvider>
    </AuthProvider>
  );
}
