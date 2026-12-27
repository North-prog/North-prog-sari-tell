"use client";
import { FormEvent, useState } from "react";
import { useCart } from "../cart-context";
import { useShop } from "../use-catalog";

const toman = (n: number) => new Intl.NumberFormat("fa-IR").format(n) + " تومان";

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const shipping = Number(useShop().settings.shipping) || 0;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    const customer = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...customer, items: items.map(({ slug, variant, quantity }) => ({ slug, variant, quantity })) })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      setCode(body.code); clear();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "ثبت سفارش انجام نشد. دوباره تلاش کنید.");
    } finally { setBusy(false); }
  }

  return <main className="admin-login-page">
    <div className="admin-login-card">
      <a className="admin-logo" href="/">Sari <span>Tell</span></a>
      {code ? <><h1>سفارش ثبت شد</h1><p>کد پیگیری: <b dir="ltr">{code}</b>. برای هماهنگی ارسال و پرداخت تماس می‌گیریم.</p></>
      : !items.length ? <><h1>سبد خرید خالی است</h1><a className="admin-back-link" href="/#products">دیدن محصولات</a></>
      : <form className="admin-login-card" style={{ padding: 0, border: 0, boxShadow: "none", width: "100%" }} onSubmit={submit}>
          <h1>ثبت سفارش</h1>
          {items.map(i => <p key={i.key}>{i.name} ({i.variant}) × {i.quantity}</p>)}
          <b>جمع: {toman(total + shipping)} {shipping ? `(با ${toman(shipping)} ارسال)` : "+ هزینه ارسال"}</b>
          <label>نام و نام خانوادگی<input name="name" autoComplete="name" required minLength={3} maxLength={80} /></label>
          <label>شماره موبایل<input name="phone" type="tel" autoComplete="tel" dir="ltr" required maxLength={15} /></label>
          <label>نشانی کامل<textarea name="address" autoComplete="street-address" rows={3} required minLength={10} maxLength={500} /></label>
          {error && <div className="admin-alert error">{error}</div>}
          <button className="admin-primary" disabled={busy}>{busy ? "در حال ثبت..." : "ثبت سفارش"}</button>
        </form>}
    </div>
  </main>;
}
