import ProductDetail from "./product-detail";

const slugs = [
  "smart-watch-active",
  "wireless-noise-cancelling-headphones",
  "fast-charge-power-bank",
  "gan-wall-charger",
  "minimal-mobile-accessories",
  "smart-home-gadget"
];

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductDetail slug={slug} />;
}
