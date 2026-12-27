"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";

type UserInfo = { firstName?: string | null; lastName?: string | null; email?: string | null; roles: string[]; permissions: string[] };
type Category = { id: string; name: string; slug: string };
type Brand = { id: string; name: string };
type Variant = { id: string; sku: string; title: string; purchasePrice: string; sellingPrice: string; compareAtPrice?: string | null; isActive: boolean };
type Product = { id: string; name: string; slug: string; status: string; category?: { name: string }; brand?: { name: string } | null; variants: Variant[]; media?: { url: string; isPrimary: boolean }[] };
type ApiList<T> = { data: T[]; meta?: { total: number; page: number; pageCount: number } };

const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const money = (value: string | number) => new Intl.NumberFormat("fa-IR").format(Number(value || 0));
const digits = (value: string) => value.replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/[,٬\s]/g, "");
const slugify = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function AdminPanel() {
  const [token, setToken] = useState("");
  const [user, setUser] = useState<UserInfo | null>(null);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [purchaseDrafts, setPurchaseDrafts] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ name: "", slug: "", categoryId: "", brandId: "", description: "", sku: "", variantTitle: "پیش‌فرض", purchasePrice: "", sellingPrice: "", compareAtPrice: "", imageUrl: "" });

  const pending = useRef<{ id: string; variant: boolean; media: boolean } | null>(null);

  const request = useCallback(async (path: string, init: RequestInit = {}) => {
    if (!API) throw new Error("آدرس API پنل مدیریت تنظیم نشده است؛ ابتدا NEXT_PUBLIC_API_URL را در تنظیمات محیطی Cloudflare وارد کنید.");
    const response = await fetch(`${API}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) }
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || `خطای سرور (${response.status})`);
    return body;
  }, [token]);

  const loadCatalog = useCallback(async () => {
    const [productResult, categoryResult, brandResult] = await Promise.all([
      request("/admin/catalog/products?page=1&limit=100"),
      request("/admin/catalog/categories"),
      request("/admin/catalog/brands")
    ]);
    const list = (productResult.data || []) as Product[];
    setProducts(list);
    setTotal(productResult.meta?.total ?? list.length);
    setCategories(categoryResult as Category[]);
    setBrands(brandResult as Brand[]);
    setForm(current => ({ ...current, categoryId: current.categoryId || categoryResult?.[0]?.id || "" }));
  }, [request]);

  useEffect(() => {
    const saved = window.sessionStorage.getItem("saritell-admin-token");
    if (saved) setToken(saved);
  }, []);

  useEffect(() => {
    if (!token) return;
    request("/admin/auth/me")
      .then((me: UserInfo) => setUser(me))
      .catch(() => { window.sessionStorage.removeItem("saritell-admin-token"); setToken(""); setUser(null); setError("نشست مدیر معتبر نیست؛ دوباره وارد شوید."); });
  }, [token, request]);

  useEffect(() => {
    if (!token || !user) return;
    loadCatalog().catch((e: Error) => setError(e.message));
  }, [token, user, loadCatalog]);

  const canRead = user?.permissions.includes("catalog:read") ?? false;
  const canWrite = user?.permissions.includes("catalog:write") ?? false;
  const visibleProducts = useMemo(() => products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.slug.includes(query.toLowerCase())), [products, query]);

  async function login(event: FormEvent) {
    event.preventDefault(); if (!API) { setError("آدرس API پنل مدیریت در محیط انتشار تنظیم نشده است."); return; } setLoginBusy(true); setError("");
    try {
      const result = await fetch(`${API}/admin/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ identifier, password }) });
      const body = await result.json().catch(() => ({}));
      if (!result.ok) throw new Error(body.message || "ورود ناموفق بود");
      window.sessionStorage.setItem("saritell-admin-token", body.accessToken);
      setToken(body.accessToken); setUser(body.user); setPassword(""); setNotice("ورود مدیر موفق بود.");
    } catch (e) { setError(e instanceof Error ? e.message : "خطای ورود"); }
    finally { setLoginBusy(false); }
  }

  function logout() {
    window.sessionStorage.removeItem("saritell-admin-token");
    setToken(""); setUser(null); setProducts([]); setNotice("از پنل خارج شدید.");
  }

  async function createProduct(event: FormEvent) {
    event.preventDefault(); if (!canWrite) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const details = {
        name: form.name, categoryId: form.categoryId,
        ...(form.brandId ? { brandId: form.brandId } : {}),
        ...(form.description ? { description: form.description, shortDescription: form.description.slice(0, 180) } : {})
      };
      // A retry after a partial failure continues the same draft product.
      if (pending.current) {
        await request(`/admin/catalog/products/${pending.current.id}`, { method: "PATCH", body: JSON.stringify({ ...details, ...(form.slug ? { slug: form.slug } : {}) }) });
      } else {
        const created = await request("/admin/catalog/products", { method: "POST", body: JSON.stringify({ ...details, slug: form.slug || slugify(form.name) || `product-${Date.now()}` }) });
        pending.current = { id: created.id, variant: false, media: false };
      }
      const product = pending.current;
      if (!product.variant) {
        await request(`/admin/catalog/products/${product.id}/variants`, { method: "POST", body: JSON.stringify({
          sku: form.sku, title: form.variantTitle, purchasePrice: digits(form.purchasePrice) || "0", sellingPrice: digits(form.sellingPrice),
          ...(form.compareAtPrice ? { compareAtPrice: digits(form.compareAtPrice) } : {})
        }) });
        product.variant = true;
      }
      if (form.imageUrl.trim() && !product.media) {
        await request(`/admin/catalog/products/${product.id}/media`, { method: "POST", body: JSON.stringify({ type: "IMAGE", url: form.imageUrl.trim(), altText: form.name, isPrimary: true }) });
        product.media = true;
      }
      await request(`/admin/catalog/products/${product.id}`, { method: "PATCH", body: JSON.stringify({ status: "ACTIVE" }) });
      pending.current = null;
      setForm(current => ({ ...current, name: "", slug: "", description: "", sku: "", purchasePrice: "", sellingPrice: "", compareAtPrice: "", imageUrl: "" }));
      setNotice("محصول، تنوع و قیمت ثبت شد و محصول منتشر شد.");
      await loadCatalog();
    } catch (e) { setError(e instanceof Error ? e.message : "ثبت محصول کامل نشد. وضعیت محصول را در فهرست بررسی کنید."); await loadCatalog().catch(() => {}); }
    finally { setBusy(false); }
  }

  async function savePrice(variant: Variant) {
    const selling = digits(priceDrafts[variant.id] ?? "");
    const purchase = digits(purchaseDrafts[variant.id] ?? "");
    if ((!selling && !purchase) || (selling && !/^\d+$/.test(selling)) || (purchase && !/^\d+$/.test(purchase))) {
      setError("حداقل یکی از قیمت‌ها را با عدد صحیح و بر حسب ریال وارد کنید.");
      return;
    }
    setBusy(true); setError(""); setNotice("");
    try {
      await request(`/admin/catalog/variants/${variant.id}`, {
        method: "PATCH",
        body: JSON.stringify({ ...(selling ? { sellingPrice: selling } : {}), ...(purchase ? { purchasePrice: purchase } : {}) })
      });
      setNotice(`قیمت ${variant.sku} به‌روزرسانی شد.`);
      setPriceDrafts(current => { const next = { ...current }; delete next[variant.id]; return next; });
      setPurchaseDrafts(current => { const next = { ...current }; delete next[variant.id]; return next; });
      await loadCatalog();
    } catch (e) { setError(e instanceof Error ? e.message : "تغییر قیمت ناموفق بود"); }
    finally { setBusy(false); }
  }

  if (!user) return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={login}>
        <a className="admin-logo" href="/">Sari <span>Tell</span></a>
        <span className="admin-kicker">MANAGEMENT CONSOLE</span>
        <h1>ورود مدیر فروشگاه</h1>
        <p>برای ورود از حساب مدیریتی ساخته‌شده در سیستم استفاده کنید.</p>
        <label>ایمیل یا شماره موبایل<input autoComplete="username" value={identifier} onChange={e => setIdentifier(e.target.value)} required /></label>
        <label>رمز عبور<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        {error && <div className="admin-alert error">{error}</div>}
        <button className="admin-primary" disabled={loginBusy || !API}>{loginBusy ? "در حال ورود..." : "ورود به پنل"}</button>
        <a className="admin-back-link" href="/">بازگشت به فروشگاه</a>
        {!API && <div className="admin-alert error">پنل هنوز به سرور API متصل نشده است. پس از استقرار API، آدرس آن باید در تنظیمات Cloudflare ثبت شود.</div>}
      </form>
    </main>
  );

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-logo" href="/">Sari <span>Tell</span></a>
        <span className="admin-side-caption">مدیریت فروشگاه</span>
        <a className="admin-side-link selected" href="#catalog">محصولات و قیمت‌ها</a>
        <span className="admin-side-link disabled">انبار و موجودی · در حال توسعه</span>
        <span className="admin-side-link disabled">سفارش‌ها و ارسال · در حال توسعه</span>
        <span className="admin-side-link disabled">مشتریان · در حال توسعه</span>
        <span className="admin-side-link disabled">پرداخت و بازپرداخت · در حال توسعه</span>
        <span className="admin-side-link disabled">تخفیف و کوپن · در حال توسعه</span>
        <span className="admin-side-link disabled">محتوا و بنرها · در حال توسعه</span>
        <div className="admin-sidebar-bottom"><span>{user.firstName || user.email || "مدیر"}</span><button onClick={logout}>خروج از حساب</button></div>
      </aside>
      <section className="admin-main">
        <header className="admin-topbar"><div><span className="admin-kicker">SARI TELL / ADMIN</span><h1>داشبورد مدیریت</h1></div><a href="/">مشاهده فروشگاه ↗</a></header>
        {error && <div className="admin-alert error">{error}</div>}
        {notice && <div className="admin-alert success">{notice}</div>}
        {!canRead && <div className="admin-alert error">این حساب مجوز مشاهده کاتالوگ را ندارد. دسترسی باید توسط مدیر ارشد در نقش کاربری تنظیم شود.</div>}
        <div className="admin-stats">
          <div><span>کل محصولات</span><b>{money(total)}</b></div>
          <div><span>محصولات بارگذاری‌شده</span><b>{money(products.length)}</b></div>
          <div><span>دسته‌بندی‌ها</span><b>{money(categories.length)}</b></div>
          <div><span>برندها</span><b>{money(brands.length)}</b></div>
        </div>
        {canWrite && <section className="admin-card" id="new-product">
          <div className="admin-section-heading"><div><span className="admin-kicker">CATALOG</span><h2>افزودن محصول جدید</h2></div><span className="admin-permission">مجوز catalog:write</span></div>
          <form className="admin-product-form" onSubmit={createProduct}>
            <label>نام محصول<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required maxLength={180}/></label>
            <label>شناسه URL (Slug)<input dir="ltr" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} placeholder="product-name (خالی باشد خودکار ساخته می‌شود)" pattern="[a-z0-9]+(?:-[a-z0-9]+)*"/></label>
            <label>دسته‌بندی<select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} required><option value="">انتخاب دسته‌بندی</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label>برند<select value={form.brandId} onChange={e => setForm({ ...form, brandId: e.target.value })}><option value="">بدون برند</option>{brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
            <label>SKU / کد کالا<input dir="ltr" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} required maxLength={80}/></label>
            <label>عنوان تنوع / مدل<input value={form.variantTitle} onChange={e => setForm({ ...form, variantTitle: e.target.value })} required maxLength={120}/></label>
            <label>قیمت خرید (ریال)<input inputMode="numeric" dir="ltr" value={form.purchasePrice} onChange={e => setForm({ ...form, purchasePrice: e.target.value })} pattern="[0-9۰-۹٠-٩,٬]*"/></label>
            <label>قیمت فروش (ریال)<input inputMode="numeric" dir="ltr" value={form.sellingPrice} onChange={e => setForm({ ...form, sellingPrice: e.target.value })} required pattern="[0-9۰-۹٠-٩,٬]+"/></label>
            <label>قیمت قبل از تخفیف (ریال)<input inputMode="numeric" dir="ltr" value={form.compareAtPrice} onChange={e => setForm({ ...form, compareAtPrice: e.target.value })} pattern="[0-9۰-۹٠-٩,٬]*"/></label>
            <label>آدرس تصویر محصول<input dir="ltr" type="url" value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..."/></label>
            <label className="admin-wide">توضیحات<textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label>
            <div className="admin-form-foot"><span>محصول پس از ثبت تنوع و قیمت به‌صورت خودکار منتشر می‌شود.</span><button className="admin-primary" disabled={busy || !canWrite}>{busy ? "در حال ذخیره..." : "ثبت و انتشار محصول"}</button></div>
          </form>
        </section>}
        <section className="admin-card" id="catalog">
          <div className="admin-section-heading"><div><span className="admin-kicker">INVENTORY CATALOG</span><h2>مدیریت محصولات و قیمت‌ها</h2></div><button className="admin-secondary" onClick={() => loadCatalog().catch(e => setError(e.message))}>بروزرسانی فهرست</button></div>
          <div className="admin-search"><input value={query} onChange={e => setQuery(e.target.value)} placeholder="جست‌وجوی نام محصول یا slug..."/><span>{visibleProducts.length} مورد</span></div>
          {!canRead ? <p className="admin-muted">برای مشاهده محصولات مجوز catalog:read لازم است.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>محصول</th><th>دسته / برند</th><th>وضعیت</th><th>تنوع و قیمت فروش</th><th>تغییر قیمت</th></tr></thead><tbody>
            {visibleProducts.map(product => <tr key={product.id}><td><b>{product.name}</b><small dir="ltr">{product.slug}</small></td><td>{product.category?.name || "—"}<small>{product.brand?.name || "بدون برند"}</small></td><td><span className={product.status === "ACTIVE" ? "admin-status active" : "admin-status"}>{product.status}</span></td><td>{product.variants.map(v => <div className="admin-variant" key={v.id}><b>{v.title}</b><small dir="ltr">{v.sku}</small><span>{money(v.sellingPrice)} ریال</span></div>)}</td><td>{product.variants.map(v => <div className="admin-price-edit" key={v.id}><input aria-label={`قیمت خرید ${v.sku}`} inputMode="numeric" dir="ltr" placeholder={`خرید ${v.purchasePrice}`} value={purchaseDrafts[v.id] ?? ""} onChange={e => setPurchaseDrafts(current => ({ ...current, [v.id]: e.target.value }))} disabled={!canWrite}/><input aria-label={`قیمت فروش ${v.sku}`} inputMode="numeric" dir="ltr" placeholder={`فروش ${v.sellingPrice}`} value={priceDrafts[v.id] ?? ""} onChange={e => setPriceDrafts(current => ({ ...current, [v.id]: e.target.value }))} disabled={!canWrite}/><button onClick={() => savePrice(v)} disabled={!canWrite || busy || (!priceDrafts[v.id] && !purchaseDrafts[v.id])}>ذخیره</button></div>)}</td></tr>)}
            {visibleProducts.length === 0 && <tr><td colSpan={5} className="admin-empty">محصولی پیدا نشد.</td></tr>}
          </tbody></table></div>}
        </section>
        <p className="admin-footer-note">تغییرات قیمت و محصولات از طریق API محافظت‌شده و مجوزهای مدیر اعمال می‌شوند. موجودی، سفارش‌ها و سایر ماژول‌ها هنوز به این رابط متصل نشده‌اند.</p>
      </section>
    </main>
  );
}
