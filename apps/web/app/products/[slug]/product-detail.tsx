"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "../../cart-context";

const products = [
  { slug:"smart-watch-active", name:"ساعت هوشمند Active", category:"ساعت هوشمند", price:"۲٬۴۹۰٬۰۰۰", amount:2490000, old:"۲٬۹۹۰٬۰۰۰", tag:"پرفروش", description:"یک همراه هوشمند برای مدیریت فعالیت‌های روزانه، اعلان‌ها و پایش وضعیت تمرین.", features:["نمایش اعلان‌های تماس و پیام","پایش فعالیت‌های روزانه و تمرین","طراحی سبک برای استفاده روزمره","رابط کاربری فارسی‌پسند"], variants:["مشکی","نقره‌ای","سبز"], images:["https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=1200&q=90"] },
  { slug:"wireless-noise-cancelling-headphones", name:"هدفون بی‌سیم نویزکنسلینگ", category:"صوتی و تصویری", price:"۳٬۸۵۰٬۰۰۰", amount:3850000, old:"", tag:"جدید", description:"هدفون بی‌سیم برای شنیدن موسیقی، تمرکز و تماس‌های روزمره؛ با طراحی دورگوشی.", features:["اتصال بی‌سیم","طراحی دورگوشی","مناسب موسیقی و تماس","کنترل آسان روی بدنه"], variants:["مشکی","سفید"], images:["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1200&q=90"] },
  { slug:"fast-charge-power-bank", name:"پاوربانک فست شارژ", category:"شارژر و پاوربانک", price:"۱٬۷۹۰٬۰۰۰", amount:1790000, old:"۲٬۱۰۰٬۰۰۰", tag:"پیشنهاد ویژه", description:"شارژ همراه برای روزهای شلوغ؛ مناسب حمل روزانه و شارژ دستگاه‌های سازگار.", features:["قابلیت شارژ همراه","طراحی قابل حمل","مناسب دستگاه‌های سازگار","درگاه‌های اتصال کاربردی"], variants:["مشکی","سفید"], images:["https://images.unsplash.com/photo-1609592806596-b43bada9f2d5?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=1200&q=90"] },
  { slug:"gan-wall-charger", name:"شارژر دیواری GaN", category:"شارژر و پاوربانک", price:"۱٬۲۵۰٬۰۰۰", amount:1250000, old:"", tag:"", description:"شارژر دیواری جمع‌وجور برای میز کار، خانه و سفر. سازگاری دقیق باید هنگام ثبت کالای واقعی مشخص شود.", features:["فرم جمع‌وجور","مناسب استفاده روزمره","طراحی مناسب سفر","مشخصات توان وابسته به مدل واقعی"], variants:["سفید","مشکی"], images:["https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1609592806596-b43bada9f2d5?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1591290619762-c588e3b6b3b4?auto=format&fit=crop&w=1200&q=90"] },
  { slug:"minimal-mobile-accessories", name:"لوازم جانبی مینیمال", category:"لوازم جانبی موبایل", price:"۶۹۰٬۰۰۰", amount:690000, old:"", tag:"محبوب", description:"مجموعه‌ای از لوازم جانبی کاربردی با ظاهر ساده و مینیمال.", features:["طراحی ساده","مناسب استفاده روزمره","انتخاب اقتصادی","مدل دقیق در زمان عرضه مشخص می‌شود"], variants:["مشکی","شفاف"], images:["https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1603313011108-4c4f2e7b6e4a?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1200&q=90"] },
  { slug:"smart-home-gadget", name:"گجت هوشمند خانه", category:"خانه هوشمند", price:"۵۸۰٬۰۰۰", amount:580000, old:"", tag:"", description:"یک گجت هوشمند برای ساده‌تر کردن بخشی از کارهای روزمره خانه.", features:["کاربری ساده","مناسب فضای خانه","قابلیت استفاده در سناریوهای هوشمند","جزئیات اتصال وابسته به مدل واقعی"], variants:["سفید"], images:["https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&w=1200&q=90","https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1200&q=90"] }
];

export default function ProductDetail({ slug }: { slug: string }) {
  const product = useMemo(() => products.find((item) => item.slug === slug), [slug]);
  const { count, openCart, addItem } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [variant, setVariant] = useState("");
  const [quantity, setQuantity] = useState(1);


  if (!product) return <main className="product-not-found" dir="rtl"><h1>محصول پیدا نشد</h1><Link href="/">بازگشت به فروشگاه</Link></main>;

  return <main className="product-page" dir="rtl">
    <div className="product-page-top"><Link href="/" className="detail-brand">sari<span>tell</span></Link><div className="detail-top-actions"><button className="detail-cart-button" onClick={openCart}>کیف خرید <b>{count}</b></button><Link href="/#products" className="back-store">← بازگشت به فروشگاه</Link></div></div>
    <div className="breadcrumbs"><Link href="/">خانه</Link><span>/</span><Link href="/#products">محصولات</Link><span>/</span><span>{product.category}</span></div>
    <section className="detail-layout">
      <div className="detail-gallery">
        <div className="detail-main-image"><img src={product.images[activeImage]} alt={product.name}/>{product.tag && <span className="detail-tag">{product.tag}</span>}</div>
        <div className="detail-thumbnails">{product.images.map((image,index)=><button key={image} className={activeImage===index?"selected":""} onClick={()=>setActiveImage(index)} aria-label={`نمایش تصویر ${index+1}`}><img src={image} alt=""/></button>)}</div>
      </div>
      <div className="detail-summary">
        <span className="detail-category">{product.category}</span>
        <h1>{product.name}</h1>
        <p className="detail-description">{product.description}</p>
        <div className="detail-price">{product.price} <small>تومان</small>{product.old && <del>{product.old} تومان</del>}</div>
        <div className="detail-divider"/>
        <div className="detail-option"><b>انتخاب رنگ / مدل</b><div className="variant-list">{product.variants.map(item=><button key={item} className={variant===item?"chosen":""} onClick={()=>setVariant(item)}>{item}</button>)}</div></div>
        <div className="detail-option"><b>تعداد</b><div className="detail-quantity"><button onClick={()=>setQuantity((n)=>Math.max(1,n-1))}>−</button><span>{quantity}</span><button onClick={()=>setQuantity((n)=>Math.min(10,n+1))}>+</button></div></div>
        <button className="detail-add" onClick={()=>addItem({slug:product.slug,name:product.name,category:product.category,price:product.price,amount:product.amount,image:product.images[0],variant:variant || product.variants[0]},quantity)}>افزودن به کیف خرید</button>
        <p className="detail-demo-warning">سبد خرید بین صفحات مشترک است و در همین مرورگر ذخیره می‌شود؛ سفارش و موجودی واقعی هنوز فعال نیستند.</p>
        <div className="detail-service"><span>ارسال</span><b>پست، تیپاکس و پیک در ساری</b><span>پرداخت</span><b>درگاه آنلاین پس از راه‌اندازی فروشگاه</b></div>
      </div>
    </section>
    <section className="detail-information"><div><span className="eyebrow">PRODUCT OVERVIEW</span><h2>جزئیات محصول</h2></div><div><h3>ویژگی‌های کلیدی</h3><ul>{product.features.map(feature=><li key={feature}>{feature}</li>)}</ul><p className="detail-disclaimer">مشخصات بالا محتوای نمایشی هستند؛ پیش از انتشار کالا باید با مشخصات دقیق مدل و اطلاعات تأییدشده تأمین‌کننده جایگزین شوند.</p></div></section>
    <footer className="detail-footer"><span>© 2026 Sari Tell · نسخه نمایشی</span><Link href="/#products">ادامه خرید</Link></footer>
  </main>;
}
