import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '@/src/components/ProductCard';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { CATEGORY_METADATA, SIGNATURE_COLLECTIONS } from '@/src/data/products';
import { CategorySlug } from '@/src/types/store';

export type SortOption = 'newest' | 'popular' | 'price-asc' | 'price-desc';

interface CatalogExplorerProps {
  title: string;
  subtitle: string;
  fixedCategory?: CategorySlug;
  onlyNewArrivals?: boolean;
  onlyBestSellers?: boolean;
  defaultSort?: SortOption;
}

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];
const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-1500', label: 'Under ₹1,500', min: 0, max: 1500 },
  { id: 'under-2000', label: 'Under ₹2,000', min: 0, max: 2000 },
  { id: '1500-2500', label: '₹1,500 – ₹2,500', min: 1500, max: 2500 },
  { id: '2500-3500', label: '₹2,500 – ₹3,500', min: 2500, max: 3500 },
  { id: 'above-3500', label: 'Above ₹3,500', min: 3500, max: Infinity },
];

export function CatalogExplorer({
  title,
  subtitle,
  fixedCategory,
  onlyNewArrivals = false,
  onlyBestSellers = false,
  defaultSort = 'newest',
}: CatalogExplorerProps) {
  const { products } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get('q') ?? searchParams.get('collection') ?? ''
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(
    fixedCategory ?? 'all'
  );
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>(
    searchParams.get('maxPrice') === '2000' ? 'under-2000' : 'all'
  );
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>(
    (searchParams.get('sort') as SortOption | null) ?? defaultSort
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(fixedCategory ?? 'all');
  }, [fixedCategory]);

  useEffect(() => {
    const q = searchParams.get('q') ?? searchParams.get('collection') ?? '';
    const maxPrice = searchParams.get('maxPrice');
    const sortParam = searchParams.get('sort') as SortOption | null;

    setSearchTerm(q);
    setSelectedPriceRange(maxPrice === '2000' ? 'under-2000' : 'all');
    setSortBy(sortParam ?? defaultSort);
  }, [searchParams, defaultSort]);

  const activeSignatureEdit = useMemo(() => {
    const editSlug = searchParams.get('edit');
    return editSlug
      ? SIGNATURE_COLLECTIONS.find((c) => c.id === editSlug) ?? null
      : null;
  }, [searchParams]);

  const baseProducts = useMemo(() => {
    return products.filter((p) => {
      if (fixedCategory && p.category !== fixedCategory) return false;
      if (
        !fixedCategory &&
        activeSignatureEdit &&
        !activeSignatureEdit.mappedCategories.includes(p.category)
      ) {
        return false;
      }
      if (onlyNewArrivals && !p.isNewArrival) return false;
      if (onlyBestSellers && !p.isBestSeller) return false;
      return true;
    });
  }, [
    products,
    fixedCategory,
    activeSignatureEdit,
    onlyNewArrivals,
    onlyBestSellers,
  ]);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    baseProducts.forEach((p) => {
      p.colors.forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      });
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [baseProducts]);

  const filteredProducts = useMemo(() => {
    const priceBracket =
      PRICE_RANGES.find((r) => r.id === selectedPriceRange) ?? PRICE_RANGES[0];
    const query = searchTerm.trim().toLowerCase();

    const list = baseProducts.filter((p) => {
      if (
        !fixedCategory &&
        selectedCategory !== 'all' &&
        p.category !== selectedCategory
      ) {
        return false;
      }

      if (query) {
        const hay = `${p.name} ${p.categoryLabel} ${p.description} ${p.sku} ${p.fabric}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }

      if (p.price < priceBracket.min || p.price > priceBracket.max) {
        return false;
      }

      if (selectedSize !== 'all' && !p.sizes.includes(selectedSize)) {
        return false;
      }

      if (
        selectedColor !== 'all' &&
        !p.colors.some((c) => c.name === selectedColor)
      ) {
        return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'popular':
          return b.popularityScore - a.popularityScore;
        case 'newest':
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  }, [
    baseProducts,
    fixedCategory,
    selectedCategory,
    searchTerm,
    selectedPriceRange,
    selectedSize,
    selectedColor,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    Boolean(activeSignatureEdit) ||
    (!fixedCategory && selectedCategory !== 'all') ||
    selectedPriceRange !== 'all' ||
    selectedSize !== 'all' ||
    selectedColor !== 'all';

  const handleClearFilters = () => {
    setSearchTerm('');
    if (!fixedCategory) setSelectedCategory('all');
    setSelectedPriceRange('all');
    setSelectedSize('all');
    setSelectedColor('all');
    setSortBy(defaultSort);
    setSearchParams({});
  };

  const FilterControls = () => (
    <div className="space-y-7">
      {/* Search within catalog */}
      <div>
        <label
          htmlFor="catalog-search"
          className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-purple mb-2.5"
        >
          Search Collection
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-brand-charcoal/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="catalog-search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Name, fabric, SKU..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-brand-ivory border border-brand-charcoal/20 focus:border-brand-purple text-sm text-brand-charcoal placeholder:text-brand-charcoal/50 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter */}
      {!fixedCategory && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-purple mb-2.5">
            Category
          </p>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`w-full text-left px-3.5 py-2 rounded-[12px] text-sm border transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-brand-purple text-brand-ivory font-medium border-brand-gold'
                  : 'border-transparent text-brand-charcoal/80 hover:bg-brand-stone'
              }`}
            >
              All Categories
            </button>
            {CATEGORY_METADATA.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`w-full text-left px-3.5 py-2 rounded-[12px] text-sm border transition-colors ${
                  selectedCategory === cat.slug
                    ? 'bg-brand-purple text-brand-ivory font-medium border-brand-gold'
                    : 'border-transparent text-brand-charcoal/80 hover:bg-brand-stone'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range Filter */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-purple mb-2.5">
          Price Range
        </p>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range) => (
            <button
              key={range.id}
              type="button"
              onClick={() => setSelectedPriceRange(range.id)}
              className={`w-full text-left px-3.5 py-2 rounded-[12px] text-sm border transition-colors ${
                selectedPriceRange === range.id
                  ? 'bg-brand-purple text-brand-ivory font-medium border-brand-gold'
                  : 'border-transparent text-brand-charcoal/80 hover:bg-brand-stone'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Size Filter */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-purple mb-2.5">
          Size
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedSize('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors ${
              selectedSize === 'all'
                ? 'border-brand-purple bg-brand-purple text-brand-ivory ring-1 ring-brand-gold/50'
                : 'border-brand-charcoal/20 text-brand-charcoal/80 hover:border-brand-purple'
            }`}
          >
            All
          </button>
          {ALL_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSelectedSize(sz)}
              className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors ${
                selectedSize === sz
                  ? 'border-brand-purple bg-brand-purple text-brand-ivory ring-1 ring-brand-gold/50'
                  : 'border-brand-charcoal/20 text-brand-charcoal/80 hover:border-brand-purple'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Colour Filter */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-purple mb-2.5">
          Colour
        </p>
        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => setSelectedColor('all')}
            className={`w-full text-left px-3.5 py-1.5 rounded-[12px] text-xs border transition-colors ${
              selectedColor === 'all'
                ? 'border-brand-purple bg-brand-purple text-brand-ivory'
                : 'border-transparent text-brand-charcoal/80 hover:bg-brand-stone'
            }`}
          >
            All Shades
          </button>
          {availableColors.map((col) => (
            <button
              key={col.name}
              type="button"
              onClick={() => setSelectedColor(col.name)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-1.5 rounded-[12px] text-xs transition-colors ${
                selectedColor === col.name
                  ? 'bg-brand-purple text-brand-ivory font-medium'
                  : 'text-brand-charcoal/80 hover:bg-brand-stone'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-brand-charcoal/25 shrink-0"
                style={{ backgroundColor: col.hex }}
              />
              <span className="truncate">{col.name}</span>
            </button>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={handleClearFilters}
          className="w-full py-2.5 rounded-full border border-brand-purple text-xs font-medium uppercase tracking-[0.12em] text-brand-purple hover:bg-brand-purple hover:text-brand-ivory transition-colors"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-brand-ivory">
      {/* Editorial Collection Header */}
      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            {siteConfig.brandName} ·{' '}
            {activeSignatureEdit ? activeSignatureEdit.subtitleBadge : 'Collection'}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-2 text-balance">
            {activeSignatureEdit ? activeSignatureEdit.title : title}
          </h1>
          <p className="text-sm sm:text-base text-brand-charcoal/80 mt-3 max-w-2xl leading-relaxed">
            {activeSignatureEdit ? activeSignatureEdit.description : subtitle}
          </p>
          {activeSignatureEdit && (
            <p className="text-xs text-brand-purple/85 mt-3 max-w-2xl">
              {activeSignatureEdit.curatorNote}
            </p>
          )}
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Toolbar: Product Count + Mobile Filter Button + Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-6 border-b border-brand-stone">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-brand-stone/60 border border-brand-gold/50 text-xs font-medium text-brand-charcoal"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-brand-purple" />
              <span>Filters</span>
            </button>

            <p className="text-xs sm:text-sm text-brand-charcoal/75 tabular-nums">
              Showing <strong className="text-brand-charcoal">{filteredProducts.length}</strong>{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs text-brand-purple underline underline-offset-4 hover:text-brand-charcoal"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <label htmlFor="catalog-sort" className="text-xs text-brand-charcoal/70 whitespace-nowrap">
              Sort by
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="flex-1 sm:flex-none px-4 py-2 min-h-[40px] rounded-full bg-brand-ivory border border-brand-charcoal/25 focus:border-brand-purple text-xs sm:text-sm text-brand-charcoal focus:outline-none"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="popular">Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Main Sidebar + Grid */}
        <div className="pt-7 sm:pt-8 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-10">
          <aside className="hidden lg:block p-5 rounded-[20px] bg-brand-stone/35 border border-brand-gold/30 self-start">
            <FilterControls />
          </aside>

          <div className="min-w-0">
            {filteredProducts.length === 0 ? (
              <div className="py-14 sm:py-16 px-6 rounded-[24px] bg-brand-stone border border-brand-gold/40 text-center">
                <p className="font-editorial text-2xl text-brand-charcoal">
                  No silhouettes matched your selection
                </p>
                <p className="text-sm text-brand-charcoal/75 mt-2">
                  Try removing a size, shade, or price filter (such as{' '}
                  {formatINR(1500)}) to explore more pieces.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-6 px-7 py-3 rounded-full bg-brand-purple text-brand-ivory text-xs font-medium uppercase tracking-[0.14em] hover:bg-brand-purple-hover transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-10">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-brand-charcoal/55"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[88vw] max-w-[320px] bg-brand-ivory text-brand-charcoal border-r border-brand-gold/50 rounded-r-[24px] h-full overflow-y-auto z-10 shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 mb-5 bg-brand-purple text-brand-ivory border-b border-brand-gold/60 rounded-tr-[24px]">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold">
                Filter Products
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-10 h-10 rounded-full flex items-center justify-center text-brand-ivory hover:text-brand-gold hover:bg-brand-ivory/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-5 pb-6">
              <FilterControls />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
