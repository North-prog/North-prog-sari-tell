"use client";
import { useEffect, useState } from "react";

type Change = { slug: string; name: string | null; price: number | null; hidden: number };
export type Extra = { slug: string; name: string; price: number; category: string; description: string; colors: string; image: string };
type Data = { changes: Change[]; extra: Extra[]; settings: Record<string, string> };
type Item = { slug: string; name: string; amount: number; price: string; old: string };

export const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

export function useShop() {
  const [data, setData] = useState<Data>({ changes: [], extra: [], settings: {} });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    fetch("/api/catalog").then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => {}).finally(() => setLoaded(true));
  }, []);
  return { ...data, loaded };
}

export function mergeCatalog<T extends Item>(base: T[], changes: Change[]): T[] {
  return base.flatMap((p) => {
    const c = changes.find((x) => x.slug === p.slug);
    if (!c) return [p];
    if (c.hidden) return [];
    const changed = c.price !== null && c.price !== p.amount;
    return [{ ...p, name: c.name ?? p.name, ...(changed ? { amount: c.price!, price: fa(c.price!), old: "" } : {}) }];
  });
}

export function useCatalog<T extends Item>(base: T[]): T[] {
  return mergeCatalog(base, useShop().changes);
}
