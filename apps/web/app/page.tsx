export default function HomePage() {
  return (
    <main className="page">
      <header className="header">
        <a className="brand" href="/">SARI TELL</a>
        <nav aria-label="ناوبری اصلی">
          <a href="#categories">دسته‌بندی‌ها</a>
          <a href="#about">درباره فروشگاه</a>
        </nav>
      </header>

      <section className="hero">
        <p className="eyebrow">فروشگاه تکنولوژی Sari Tell</p>
        <h1>تکنولوژی، ساده‌تر از همیشه.</h1>
        <p className="intro">گجت‌ها و لوازم دیجیتال منتخب؛ خرید آنلاین از ساری، ارسال به سراسر ایران.</p>
        <a className="cta" href="#categories">مشاهده دسته‌بندی‌ها</a>
      </section>

      <section id="categories" className="section">
        <p className="eyebrow">شروع خرید</p>
        <h2>دسته‌بندی محصولات</h2>
        <div className="category-grid">
          {[
            "ساعت هوشمند و دستبند سلامتی",
            "هندزفری، هدفون و اسپیکر",
            "شارژر، کابل و پاوربانک",
            "قاب، گلس و لوازم جانبی",
            "گجت و خانه هوشمند",
            "لوازم کامپیوتر و لپ‌تاپ",
            "ابزارهای الکترونیکی و دیجیتال",
            "محصولات خاص و ترند"
          ].map((item) => <article className="category" key={item}>{item}</article>)}
        </div>
      </section>

      <footer id="about">Sari Tell — فروش حضوری در ساری و فروش آنلاین در سراسر ایران</footer>
    </main>
  );
}
