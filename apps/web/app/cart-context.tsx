"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  key: string;
  slug: string;
  name: string;
  category: string;
  price: string;
  amount: number;
  image: string;
  variant: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "key" | "quantity">, quantity?: number) => void;
  removeOne: (key: string) => void;
  addOne: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "saritell-demo-cart-v1";

function isStoredCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return typeof item.key === "string"
    && typeof item.slug === "string" && item.slug.length > 0
    && typeof item.name === "string" && typeof item.category === "string"
    && typeof item.price === "string"
    && Number.isSafeInteger(item.amount) && (item.amount ?? -1) >= 0
    && typeof item.image === "string"
    && typeof item.variant === "string"
    && Number.isSafeInteger(item.quantity) && (item.quantity ?? 0) >= 1 && (item.quantity ?? 100) <= 99;
}

function readStoredCart(): CartItem[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStoredCartItem).slice(0, 100);
  } catch {
    return [];
  }
}

function writeStoredCart(items: CartItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // The cart remains usable for this page session when browser storage is unavailable.
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(readStoredCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeStoredCart(items);
  }, [items, hydrated]);

  const addItem: CartContextValue["addItem"] = (item, quantity = 1) => {
    const key = item.slug + "::" + item.variant;
    setItems((current) => {
      const found = current.find((entry) => entry.key === key);
      if (found) return current.map((entry) => entry.key === key ? { ...entry, quantity: Math.min(99, entry.quantity + quantity) } : entry);
      return [...current, { ...item, key, quantity: Math.min(99, Math.max(1, quantity)) }];
    });
    setIsOpen(true);
  };

  const removeOne = (key: string) => setItems((current) => current.flatMap((item) => item.key !== key ? [item] : item.quantity > 1 ? [{ ...item, quantity: item.quantity - 1 }] : []));
  const addOne = (key: string) => setItems((current) => current.map((item) => item.key === key ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item));
  const value = useMemo(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + item.amount * item.quantity, 0),
    isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addItem,
    removeOne,
    addOne,
    clear: () => setItems([])
  }), [items, isOpen]);
  return <CartContext.Provider value={value}>{children}<CartDrawer /></CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

function formatToman(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value) + " تومان";
}

function CartDrawer() {
  const { items, count, total, isOpen, closeCart, removeOne, addOne } = useCart();
  if (!isOpen) return null;
  return <div className="cart-backdrop" onClick={closeCart}>
    <aside className="cart-panel" dir="rtl" role="dialog" aria-modal="true" aria-label="سبد خرید" onClick={(event) => event.stopPropagation()}>
      <div className="cart-panel-head"><div><span className="eyebrow">SARI TELL</span><h2>کیف خرید <small>({count})</small></h2></div><button className="cart-close" onClick={closeCart} aria-label="بستن">×</button></div>
      {items.length ? <>
        <div className="cart-list">{items.map((item) => <div className="cart-line" key={item.key}>
          <img src={item.image} alt="" /><div className="cart-line-info"><b>{item.name}</b><span>{item.variant}</span><span>{formatToman(item.amount)}</span>
            <div className="quantity-control"><button onClick={() => removeOne(item.key)} aria-label="کاهش تعداد">−</button><span>{item.quantity}</span><button onClick={() => addOne(item.key)} aria-label="افزایش تعداد">+</button></div>
          </div>
        </div>)}</div>
        <div className="cart-total"><span>جمع نمایشی سبد</span><b>{formatToman(total)}</b></div>
        <p className="cart-demo-note">این سبد خرید در همین مرورگر ذخیره می‌شود؛ پرداخت آنلاین هنوز فعال نیست و پس از ثبت سفارش تماس می‌گیریم.</p>
        <a className="cart-continue" style={{ textAlign: "center" }} href="/checkout/">ثبت سفارش</a>
      </> : <div className="cart-empty"><b>کیف خرید خالی است</b><p>محصول موردنظرت را از فروشگاه انتخاب کن.</p><button onClick={closeCart}>بازگشت به فروشگاه</button></div>}
    </aside>
  </div>;
}
