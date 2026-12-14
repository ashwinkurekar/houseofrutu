import { CatalogExplorer } from '@/src/components/CatalogExplorer';
import { PageMeta } from '@/src/components/PageMeta';
import { siteConfig } from '@/src/config/siteConfig';
import { CATEGORY_METADATA } from '@/src/data/products';
import { CategorySlug } from '@/src/types/store';

export function ShopAllPage() {
  return (
    <>
      <PageMeta
        title={`Shop All — ${siteConfig.brandName}`}
        description={`Browse the full ${siteConfig.brandName} collection of kurtis, dresses, co-ord sets, tops, bottoms, and accessories.`}
      />
      <CatalogExplorer
        title="Shop All Silhouettes"
        subtitle={`Explore the complete ${siteConfig.brandName} wardrobe—crafted in breathable cottons, stonewashed linens, and natural weaves.`}
      />
    </>
  );
}

export function NewArrivalsPage() {
  return (
    <>
      <PageMeta
        title={`New Arrivals — ${siteConfig.brandName}`}
        description={`Discover the latest seasonal drops at ${siteConfig.brandName}.`}
      />
      <CatalogExplorer
        title="New Arrivals"
        subtitle="Fresh seasonal releases across tailored kurtis, fluid dresses, and stonewashed linen co-ord sets."
        onlyNewArrivals
        defaultSort="newest"
      />
    </>
  );
}

export function BestSellersPage() {
  return (
    <>
      <PageMeta
        title={`Best Sellers — ${siteConfig.brandName}`}
        description={`Most wanted everyday fashion essentials at ${siteConfig.brandName}.`}
      />
      <CatalogExplorer
        title="Best Sellers & Most Wanted"
        subtitle="Signature silhouettes loved for breathable comfort, thoughtful pockets, and repeat-wear tailoring."
        onlyBestSellers
        defaultSort="popular"
      />
    </>
  );
}

export function CategoryPage({ category }: { category: CategorySlug }) {
  const meta =
    CATEGORY_METADATA.find((c) => c.slug === category) ?? CATEGORY_METADATA[0];

  return (
    <>
      <PageMeta
        title={`${meta.label} — ${siteConfig.brandName}`}
        description={meta.description}
      />
      <CatalogExplorer
        title={meta.label}
        subtitle={meta.description}
        fixedCategory={category}
      />
    </>
  );
}
