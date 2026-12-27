"use client";
import { useEffect, useState } from "react";
import { useCart } from "../cart-context";
import { fa, useShop } from "../use-catalog";

export default function ItemPage() {
  const { extra, loaded } = useShop();
  const { addItem } = useCart();
  const [slug, setSlug] = useState("");
  const [color, setColor] = useState("");
  useEffect(() => setSlug(new URLSearchParams(location.search).get("s") ?? ""), []);
  const p = extra.find((x) => x.slug === slug);
  if (!p) return <main className="product-not-found"><h1>{loaded ? "محصول پیدا نشد" : "در حال بارگذاری..."}</h1><a href="/">بازگشت به فروشگاه</a></main>;
  const colors = p.colors.split(/[,،]/).map((c) => c.trim()).filter(Boolean);
  return <main className="product-page">
    <div className="product-page-top"><a href="/" className="detail-brand">sari<span>tell</span></a><a className="back-store" href="/#products">بازگشت به فروشگاه</a></div>
    <section className="detail-layout">
      <div className="detail-main-image">{p.image && <img src={p.image} alt={p.name} />}</div>
      <div className="detail-summary">
        <h1>{p.name}</h1><p className="detail-description">{p.description}</p>
        <div className="detail-price">{fa(p.price)} <small>تومان</small></div>
        <div className="variant-list">{colors.map((c) => <button key={c} className={(color || colors[0]) === c ? "chosen" : ""} onClick={() => setColor(c)}>{c}</button>)}</div>
        <button className="detail-add" onClick={() => addItem({ slug: p.slug, name: p.name, category: p.category, price: fa(p.price), amount: p.price, image: p.image, variant: color || colors[0] || "پیش‌فرض" })}>افزودن به کیف خرید</button>
      </div>
    </section>
  </main>;
}
