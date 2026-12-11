"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { MAX_LINE_QUANTITY } from "@/lib/order-config";
import type { VariantSlug } from "@/lib/catalog/types";

export type CartItemInput = {
  productSlug: string;
  productName: string;
  categoryName: string;
  variantSlug: VariantSlug | null;
  variantName: string | null;
  unitPrice: number;
};

export type CartItem = CartItemInput & {
  key: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  itemCount: number;
  subtotal: number;
  addItem: (item: CartItemInput, quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "mouslim-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);

export function cartLineKey(
  productSlug: string,
  variantSlug: string | null,
): string {
  return `${productSlug}::${variantSlug ?? "default"}`;
}

function isStoredItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.key === "string" &&
    typeof item.productSlug === "string" &&
    typeof item.productName === "string" &&
    typeof item.categoryName === "string" &&
    (typeof item.variantSlug === "string" || item.variantSlug === null) &&
    (typeof item.variantName === "string" || item.variantName === null) &&
    typeof item.unitPrice === "number" &&
    Number.isInteger(item.unitPrice) &&
    item.unitPrice >= 0 &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= MAX_LINE_QUANTITY
  );
}

function readCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isStoredItem)
      .slice(0, 30)
      .map((item) => ({
        ...item,
        quantity: Math.min(item.quantity, MAX_LINE_QUANTITY),
      }));
  } catch {
    return [];
  }
}

function subscribeToHydration() {
  return () => {};
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() =>
    typeof window === "undefined" ? [] : readCart(),
  );
  // The server snapshot is `false`, so cart-dependent UI stays hidden during
  // hydration. React then re-renders with the client snapshot.
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable in private mode; the in-memory cart still
      // works for the current session.
    }
  }, [items, hydrated]);

  const addItem = useCallback((input: CartItemInput, quantity = 1) => {
    const key = cartLineKey(input.productSlug, input.variantSlug);
    const safeQuantity = Math.max(
      1,
      Math.min(Math.floor(quantity), MAX_LINE_QUANTITY),
    );

    setItems((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) {
        return current.map((item) =>
          item.key === key
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + safeQuantity,
                  MAX_LINE_QUANTITY,
                ),
              }
            : item,
        );
      }
      return [...current, { ...input, key, quantity: safeQuantity }];
    });
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((current) => {
      if (quantity < 1) {
        return current.filter((item) => item.key !== key);
      }
      return current.map((item) =>
        item.key === key
          ? {
              ...item,
              quantity: Math.min(
                Math.floor(quantity),
                MAX_LINE_QUANTITY,
              ),
            }
          : item,
      );
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((current) => current.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
    return {
      items,
      hydrated,
      itemCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
