"use client";
import { useEffect, useState } from "react";

type Change = { slug: string; name: string | null; price: number | null; hidden: number };
type Item = { slug: string; name: string; amount: number; price: string; old: string };

export function useCatalog<T extends Item>(base: T[]): T[] {
  const [changes, setChanges] = useState<Change[]>([]);
  useEffect(() => {
    fetch("/api/catalog").then((r) => (r.ok ? r.json() : [])).then(setChanges).catch(() => {});
  }, []);
  return base.flatMap((p) => {
    const c = changes.find((x) => x.slug === p.slug);
    if (!c) return [p];
    if (c.hidden) return [];
    const changed = c.price !== null && c.price !== p.amount;
    return [{ ...p, name: c.name ?? p.name, ...(changed ? { amount: c.price!, price: new Intl.NumberFormat("fa-IR").format(c.price!), old: "" } : {}) }];
  });
}
