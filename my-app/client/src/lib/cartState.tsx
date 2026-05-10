// src/lib/cartState.tsx
"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";
import { getCart } from "./cart";

type CartContextType = {
  totalItems: number;
  setTotalItems: (n: number) => void;
};

const CartContext = createContext<CartContextType>({
  totalItems: 0,
  setTotalItems: () => {},
});

type CartProviderProps = {
  children: React.ReactNode;
};

export function CartProvider({ children }: CartProviderProps) {
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const cart = await getCart();
        setTotalItems(cart?.totalItems ?? 0);
      } catch {
        setTotalItems(0);
      }
    }
    load();
  }, []);

  return (
    <CartContext.Provider value={{ totalItems, setTotalItems }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
