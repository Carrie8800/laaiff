"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { SubmissionEntry } from "./types";

type Ctx = {
  items: SubmissionEntry[];
  addItem: (item: SubmissionEntry) => void;
  updateItem: (cartId: string, item: SubmissionEntry) => void;
  removeItem: (cartId: string) => void;
  clear: () => void;
};

const CartContext = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SubmissionEntry[]>([]);

  const addItem = (item: SubmissionEntry) => setItems((prev) => [...prev, item]);
  const updateItem = (cartId: string, item: SubmissionEntry) =>
    setItems((prev) => prev.map((i) => (i.cartId === cartId ? item : i)));
  const removeItem = (cartId: string) =>
    setItems((prev) => prev.filter((i) => i.cartId !== cartId));
  const clear = () => setItems([]);

  return (
    <CartContext.Provider value={{ items, addItem, updateItem, removeItem, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
