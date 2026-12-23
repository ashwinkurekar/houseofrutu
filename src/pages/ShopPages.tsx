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
        subtitle={`Modern workwear with a traditional soul. Browse the ${siteConfig.brandName} wardrobe for the workplace and beyond.`}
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
        subtitle="Seasonal releases in kurtis, dresses, and everyday separates."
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
        description={`Popular everyday pieces at ${siteConfig.brandName}.`}
      />
      <CatalogExplorer
        title="Best Sellers & Most Wanted"
        subtitle="Everyday favourites chosen for comfort and simple styling from work to after work."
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
