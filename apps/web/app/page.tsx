"use client";
import { useMemo, useState } from "react";
import { useCart } from "./cart-context";
import { fa, mergeCatalog, useShop } from "./use-catalog";
const categories = ["همه محصولات","ساعت هوشمند","صوتی و تصویری","شارژر و پاوربانک","لوازم جانبی موبایل","خانه هوشمند","کامپیوتر و لپ‌تاپ","گجت‌های خاص"];
const products = [
 {id:1,amount:2490000,slug:"smart-watch-active",name:"ساعت هوشمند Active",category:"ساعت هوشمند",price:"۲٬۴۹۰٬۰۰۰",old:"۲٬۹۹۰٬۰۰۰",tag:"پرفروش",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85"},
 {id:2,amount:3850000,slug:"wireless-noise-cancelling-headphones",name:"هدفون بی‌سیم نویزکنسلینگ",category:"صوتی و تصویری",price:"۳٬۸۵۰٬۰۰۰",old:"",tag:"جدید",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85"},
 {id:3,amount:1790000,slug:"fast-charge-power-bank",name:"پاوربانک فست شارژ",category:"شارژر و پاوربانک",price:"۱٬۷۹۰٬۰۰۰",old:"۲٬۱۰۰٬۰۰۰",tag:"پیشنهاد ویژه",image:"https://images.unsplash.com/photo-1609592806596-b43bada9f2d5?auto=format&fit=crop&w=1000&q=85"},
 {id:4,amount:1250000,slug:"gan-wall-charger",name:"شارژر دیواری GaN",category:"شارژر و پاوربانک",price:"۱٬۲۵۰٬۰۰۰",old:"",tag:"",image:"https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1000&q=85"},
 {id:5,amount:690000,slug:"minimal-mobile-accessories",name:"لوازم جانبی مینیمال",category:"لوازم جانبی موبایل",price:"۶۹۰٬۰۰۰",old:"",tag:"محبوب",image:"https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=1000&q=85"},
 {id:6,amount:580000,slug:"smart-home-gadget",name:"گجت هوشمند خانه",category:"خانه هوشمند",price:"۵۸۰٬۰۰۰",old:"",tag:"",image:"https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1000&q=85"}
];
export default function HomePage(){
 const [active,setActive]=useState("همه محصولات"),[search,setSearch]=useState(""),[sort,setSort]=useState("featured"),[minPrice,setMinPrice]=useState(""),[maxPrice,setMaxPrice]=useState("");
 const { count, openCart, addItem } = useCart();
 const shop = useShop();
 const catalog = useMemo(()=>[
  ...mergeCatalog(products, shop.changes).map(p=>({...p,href:`/products/${p.slug}/`,color:""})),
  ...shop.extra.map(p=>({id:p.slug,slug:p.slug,name:p.name,category:p.category,amount:p.price,price:fa(p.price),old:"",tag:"",image:p.image,href:`/item/?s=${p.slug}`,color:p.colors.split(/[,،]/)[0].trim()}))
 ],[shop.changes,shop.extra]);
 const visible=useMemo(()=>{
  const min=minPrice.trim()?Number(minPrice):0;
  const max=maxPrice.trim()?Number(maxPrice):Number.POSITIVE_INFINITY;
  const filtered=catalog.filter(p=>(active==="همه محصولات"||p.category===active)&&(!search.trim()||p.name.includes(search.trim())||p.category.includes(search.trim()))&&p.amount>=min&&p.amount<=max);
  if(sort==="price-asc") filtered.sort((a,b)=>a.amount-b.amount);
  if(sort==="price-desc") filtered.sort((a,b)=>b.amount-a.amount);
  if(sort==="name") filtered.sort((a,b)=>a.name.localeCompare(b.name,"fa"));
  return filtered;
 },[catalog,active,search,sort,minPrice,maxPrice]);
 function add(p: typeof catalog[number]) { const defaults: Record<string,string> = {"smart-watch-active":"مشکی","wireless-noise-cancelling-headphones":"مشکی","fast-charge-power-bank":"مشکی","gan-wall-charger":"سفید","minimal-mobile-accessories":"مشکی","smart-home-gadget":"سفید"}; addItem({slug:p.slug,name:p.name,category:p.category,price:p.price,amount:p.amount,image:p.image,variant:p.color || defaults[p.slug] || "پیش‌فرض"}); }
 return <main className="site-shell">
  <div className="topline">{shop.settings.banner || "ارسال به سراسر ایران · فروشگاه حضوری Sari Tell در ساری"}</div>
  <header className="header"><a className="brand" href="#" aria-label="Sari Tell">sari<span>tell</span></a><nav className="main-nav"><a href="#products">فروشگاه</a><a href="#categories">دسته‌بندی‌ها</a><a href="#story">داستان ما</a></nav><div className="header-actions"><label className="search-box"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="جست‌وجو"/></label><button className="bag-button" onClick={openCart} aria-label="باز کردن سبد خرید">کیف خرید <b>{count}</b></button></div></header>
  <section className="hero hero-watch"><div className="hero-copy"><span className="eyebrow">SARI TELL · SMART LIVING</span><h1>هوشمندتر زندگی کن.</h1><p>تکنولوژی‌هایی برای هر روز؛ ساده، کاربردی و انتخاب‌شده با دقت.</p><a className="blue-link" href="#products">خرید محصولات <span>←</span></a></div><div className="hero-photo watch-photo" role="img" aria-label="ساعت هوشمند روی پس‌زمینه روشن"/></section>
  <section className="hero hero-sound"><div className="hero-photo sound-photo" role="img" aria-label="هدفون و تجهیزات صوتی"/></section>
  <section className="split-copy"><span className="eyebrow">SOUND WITHOUT LIMITS</span><h2>صدایی که<br/>همراه توست.</h2><p>برای تمرکز، حرکت و لحظه‌هایی که فقط به موسیقی نیاز داری.</p><a className="blue-link" href="#products">کشف محصولات صوتی <span>←</span></a></section>
  <section id="categories" className="categories-section"><div className="section-intro"><span className="eyebrow">EXPLORE SARI TELL</span><h2>تکنولوژی، برای سبک زندگی تو.</h2><p>از گجت‌های روزمره تا ابزارهای هوشمند؛ انتخابت را پیدا کن.</p></div><div className="category-grid">{categories.slice(1).map((c,i)=><button key={c} className="category-tile" onClick={()=>{setActive(c);document.getElementById("products")?.scrollIntoView({behavior:"smooth"})}}><span className="category-number">0{i+1}</span><b>{c}</b><span className="tile-arrow">↗</span></button>)}</div></section>
  <section id="products" className="products-section"><div className="products-head"><div><span className="eyebrow">THE SARI TELL EDIT</span><h2>منتخب‌های این هفته.</h2></div><span className="demo-label">نسخه نمایشی · اطلاعات نمونه</span></div><div className="filter-row">{categories.map(c=><button key={c} onClick={()=>setActive(c)} className={active===c?"filter active":"filter"}>{c}</button>)}</div><div className="catalog-tools"><label>حداقل قیمت <input inputMode="numeric" type="number" min="0" placeholder="تومان" value={minPrice} onChange={e=>setMinPrice(e.target.value)}/></label><label>حداکثر قیمت <input inputMode="numeric" type="number" min="0" placeholder="تومان" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)}/></label><label>مرتب‌سازی <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">پیشنهادی</option><option value="price-asc">ارزان‌ترین</option><option value="price-desc">گران‌ترین</option><option value="name">نام محصول</option></select></label><span className="result-count">{visible.length} محصول</span><button className="reset-catalog" onClick={()=>{setSearch("");setActive("همه محصولات");setSort("featured");setMinPrice("");setMaxPrice("")}}>پاک‌کردن فیلترها</button></div><div className="product-grid">{visible.map(p=><article className="product-card" key={p.id}><a className="product-visual" href={p.href}><img src={p.image} alt={p.name} loading="lazy"/>{p.tag&&<span className="product-tag">{p.tag}</span>}</a><div className="product-info"><span className="product-category">{p.category}</span><h3>{p.name}</h3><div className="price-row"><b>{p.price} <small>تومان</small></b>{p.old&&<del>{p.old}</del>}</div><a className="product-detail-link" href={p.href}>مشاهده جزئیات محصول <span>←</span></a><button className="add-button" onClick={()=>add(p)}>افزودن به کیف خرید <span>+</span></button></div></article>)}{!visible.length&&<p className="empty-state">محصولی با این مشخصات پیدا نشد.</p>}</div><p className="demo-note">قیمت‌ها و اطلاعات محصولات نمونه هستند و برای نمایش اولیه استفاده شده‌اند.</p></section>
  <section id="story" className="story-section"><span className="eyebrow">A BETTER WAY TO TECH</span><h2>کمتر، اما بهتر.</h2><p>در Sari Tell باور داریم انتخاب خوب، از میان گزینه‌های درست شروع می‌شود. ما گجت‌ها و لوازم دیجیتال کاربردی را برای زندگی روزمره گرد هم می‌آوریم.</p><a className="blue-link" href="#categories">درباره Sari Tell <span>←</span></a></section>
  <footer className="footer"><div className="footer-top"><a className="brand footer-brand" href="#">sari<span>tell</span></a><p>تجربه‌ای ساده‌تر از دنیای تکنولوژی.</p><a href="#products">مشاهده فروشگاه ↑</a></div><div className="footer-bottom"><span>{[shop.settings.address, shop.settings.phone].filter(Boolean).join(" | ") || "فروش حضوری در ساری"}</span><span>© 2026 Sari Tell · نسخه نمایشی</span></div></footer>

 </main>
}