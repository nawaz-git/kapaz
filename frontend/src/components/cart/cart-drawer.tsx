"use client";

import { useEffect } from "react";

import { cn } from "@/components/ui";
import { useCartDrawer } from "@/state/cart-drawer-store";
import { CartPanel } from "./cart-page";

export function CartDrawer() {
  const { closeCartDrawer, isCartDrawerOpen } = useCartDrawer();

  useEffect(() => {
    if (!isCartDrawerOpen) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousBodyPosition = document.body.style.position;
    const previousBodyTop = document.body.style.top;
    const previousBodyLeft = document.body.style.left;
    const previousBodyRight = document.body.style.right;
    const previousBodyWidth = document.body.style.width;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    const scrollY = window.scrollY;

    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.documentElement.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeCartDrawer();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.body.style.position = previousBodyPosition;
      document.body.style.top = previousBodyTop;
      document.body.style.left = previousBodyLeft;
      document.body.style.right = previousBodyRight;
      document.body.style.width = previousBodyWidth;
      document.documentElement.style.overflow = previousDocumentOverflow;
      window.scrollTo(0, scrollY);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeCartDrawer, isCartDrawerOpen]);

  if (!isCartDrawerOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <button
        aria-label="Close cart"
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
        onClick={closeCartDrawer}
        type="button"
      />
      <aside
        aria-labelledby="cart-drawer-title"
        aria-modal="true"
        className={cn(
          "absolute right-0 top-0 z-10 h-dvh w-full max-w-[460px] bg-surface",
          "border-l border-border shadow-[-18px_0_42px_oklch(11%_0.01_50_/_0.24)]",
          "sm:rounded-l-lg",
        )}
        role="dialog"
      >
        <CartPanel
          className="h-full border-l-0 sm:rounded-l-lg"
          closeLabel="Close cart"
          onClose={closeCartDrawer}
          titleId="cart-drawer-title"
        />
      </aside>
    </div>
  );
}
