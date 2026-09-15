'use client';

import {
  DEFAULT_CURRENCY,
  FREE_SHIPPING_THRESHOLD,
  MAX_CART_ITEM_QUANTITY,
  STANDARD_SHIPPING_FEE,
} from '@evahhglam/constants';
import type { CartSummary, ProductSummary, ProductVariant } from '@evahhglam/types';
import { addToCartSchema } from '@evahhglam/validation';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';

/**
 * Client-side cart.
 *
 * Mirrors the API's cart shape closely enough that swapping to server-backed
 * carts (POST /api/cart/items with the x-cart-id header) only touches this file.
 * Unit prices here are *display* snapshots; the order's priceAtPurchase is
 * always set by the API at checkout.
 */

export interface LocalCartItem {
  id: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  product: ProductSummary;
  variant: ProductVariant | null;
  unitPrice: number;
}

interface State {
  items: LocalCartItem[];
  hydrated: boolean;
}

type Action =
  | { type: 'hydrate'; items: LocalCartItem[] }
  | { type: 'add'; item: LocalCartItem }
  | { type: 'setQuantity'; id: string; quantity: number }
  | { type: 'remove'; id: string }
  | { type: 'clear' };

const STORAGE_KEY = 'evahhglam.cart.v1';

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return { items: action.items, hydrated: true };
    case 'add': {
      const existing = state.items.find(
        (i) => i.productId === action.item.productId && i.variantId === action.item.variantId,
      );
      if (existing) {
        const quantity = Math.min(existing.quantity + action.item.quantity, MAX_CART_ITEM_QUANTITY);
        return { ...state, items: state.items.map((i) => (i.id === existing.id ? { ...i, quantity } : i)) };
      }
      return { ...state, items: [...state.items, action.item] };
    }
    case 'setQuantity':
      if (action.quantity <= 0) return { ...state, items: state.items.filter((i) => i.id !== action.id) };
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.id ? { ...i, quantity: Math.min(action.quantity, MAX_CART_ITEM_QUANTITY) } : i,
        ),
      };
    case 'remove':
      return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    case 'clear':
      return { ...state, items: [] };
  }
}

export function summarise(items: Array<{ quantity: number; unitPrice: number }>): CartSummary {
  const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
  const subtotal = round(items.reduce((s, i) => s + i.unitPrice * i.quantity, 0));
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const taxAmount = round(subtotal * 0.03);
  return {
    itemCount,
    subtotal,
    shippingFee,
    taxAmount,
    discountAmount: 0,
    total: round(subtotal + shippingFee + taxAmount),
    currency: DEFAULT_CURRENCY,
  };
}

interface CartContextValue {
  items: LocalCartItem[];
  summary: CartSummary;
  hydrated: boolean;
  add: (input: { product: ProductSummary; variant: ProductVariant | null; unitPrice: number; quantity: number }) => { ok: true } | { ok: false; error: string };
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [], hydrated: false });

  // Hydrate from localStorage after mount (avoids SSR mismatch).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      dispatch({ type: 'hydrate', items: raw ? (JSON.parse(raw) as LocalCartItem[]) : [] });
    } catch {
      dispatch({ type: 'hydrate', items: [] });
    }
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      /* storage unavailable — cart stays in memory for this session */
    }
  }, [state.items, state.hydrated]);

  const add = useCallback<CartContextValue['add']>(({ product, variant, unitPrice, quantity }) => {
    const parsed = addToCartSchema.safeParse({ productId: product.id, variantId: variant?.id ?? null, quantity });
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid item' };
    }
    if (variant && quantity > variant.stockQuantity) {
      return { ok: false, error: `Only ${variant.stockQuantity} left in stock` };
    }
    dispatch({
      type: 'add',
      item: {
        id: `${product.id}:${variant?.id ?? 'default'}`,
        productId: product.id,
        variantId: variant?.id ?? null,
        quantity: parsed.data.quantity,
        product,
        variant,
        unitPrice,
      },
    });
    return { ok: true };
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      summary: summarise(state.items),
      hydrated: state.hydrated,
      add,
      setQuantity: (id, quantity) => dispatch({ type: 'setQuantity', id, quantity }),
      remove: (id) => dispatch({ type: 'remove', id }),
      clear: () => dispatch({ type: 'clear' }),
    }),
    [state, add],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
