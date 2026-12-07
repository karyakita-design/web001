import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { CATEGORIES, COLLECTIONS } from '../data/catalog';
import {
  DEFAULT_FILTERS,
  formatMoney,
  getCategoryLabel,
  useStore,
} from '../context/StoreContext';
import { CategoryId, SortOption } from '../types/commerce';
import { ProductCard } from '../components/ProductCard';

const ALL_BRANDS = ['Auralis', 'Krono', 'Atelier Nord', 'Veld Studio', 'Marrow', 'Skinlab', 'Kinet'];
const ALL_MATERIALS = [
  'Anodized Aluminum',
  'Grade-5 Titanium',
  'Raw Stoneware',
  'Virgin Wool',
  'Full-Grain Leather',
  'Frosted Glass & Ceramic',
  'Matte Stainless Steel',
  'Engineered Ripstop Mesh',
];

export function CatalogPage() {
  const {
    products,
    filters,
    setFilters,
    resetFilters,
    navigateHome,
  } = useStore();

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (!mobileFilterOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFilterOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileFilterOpen]);

  const filteredProducts = useMemo(() => {
    const q = filters.query.trim().toLowerCase();

    const list = products.filter((product) => {
      if (filters.category !== 'all' && product.category !== filters.category) return false;
      if (filters.collection !== 'all' && product.collection !== filters.collection) return false;
      if (filters.brands.length > 0 && !filters.brands.includes(product.brand)) return false;
      if (filters.materials.length > 0 && !filters.materials.includes(product.material)) {
        return false;
      }
      if (product.price < filters.minPrice || product.price > filters.maxPrice) return false;
      if (filters.minRating > 0 && product.rating < filters.minRating) return false;
      if (filters.inStockOnly && !product.inStock) return false;
      if (filters.onSaleOnly && !product.originalPrice) return false;

      if (q) {
        const hay = [
          product.name,
          product.brand,
          product.category,
          product.subcategory,
          product.collection,
          product.material,
          product.summary,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (filters.sort) {
      case 'newest':
        sorted.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
        break;
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'best-selling':
        sorted.sort(
          (a, b) =>
            Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)) ||
            b.reviewCount - a.reviewCount
        );
        break;
      case 'highest-rated':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'featured':
      default:
        sorted.sort((a, b) => Number(Boolean(b.isTrending)) - Number(Boolean(a.isTrending)));
        break;
    }
    return sorted;
  }, [products, filters]);

  const toggleBrand = (brand: string) => {
    setFilters((prev) => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter((b) => b !== brand)
        : [...prev.brands, brand],
    }));
  };

  const toggleMaterial = (material: string) => {
    setFilters((prev) => ({
      ...prev,
      materials: prev.materials.includes(material)
        ? prev.materials.filter((m) => m !== material)
        : [...prev.materials, material],
    }));
  };

  const activeFilterCount =
    (filters.category !== 'all' ? 1 : 0) +
    (filters.collection !== 'all' ? 1 : 0) +
    (filters.query.trim() ? 1 : 0) +
    filters.brands.length +
    filters.materials.length +
    (filters.maxPrice < DEFAULT_FILTERS.maxPrice ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.onSaleOnly ? 1 : 0);

  const FilterPanelContent = (
    <div className="space-y-7">
      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-semibold text-[var(--text-primary)]">Department</h3>
        <div className="mt-2.5 space-y-1">
          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, category: 'all' }))}
            className={`flex min-h-[38px] w-full items-center justify-between rounded-md px-2.5 text-left text-sm transition-colors ${
              filters.category === 'all'
                ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>All Departments</span>
            <span className="tabular-price text-xs">{products.length}</span>
          </button>
          {CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            const active = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, category: cat.id }))}
                className={`flex min-h-[38px] w-full items-center justify-between rounded-md px-2.5 text-left text-sm transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{cat.name}</span>
                <span className="tabular-price text-xs">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Ceiling */}
      <div className="border-t border-[var(--border-subtle)] pt-6">
        <div className="flex items-center justify-between">
          <label
            htmlFor="catalog-price-range"
            className="text-xs font-semibold text-[var(--text-primary)]"
          >
            Maximum Price
          </label>
          <span className="tabular-price text-xs font-semibold text-[var(--accent-ink)]">
            Up to {formatMoney(filters.maxPrice)}
          </span>
        </div>
        <input
          id="catalog-price-range"
          type="range"
          min={100}
          max={700}
          step={20}
          value={filters.maxPrice}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))
          }
          className="mt-3 w-full accent-[var(--accent)]"
        />
        <div className="mt-1 flex justify-between text-[11px] text-[var(--text-muted)] tabular-price">
          <span>$100</span>
          <span>$400</span>
          <span>$700</span>
        </div>
      </div>

      {/* Collection */}
      <div className="border-t border-[var(--border-subtle)] pt-6">
        <label
          htmlFor="catalog-collection-select"
          className="block text-xs font-semibold text-[var(--text-primary)]"
        >
          Collection
        </label>
        <select
          id="catalog-collection-select"
          value={filters.collection}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, collection: e.target.value }))
          }
          className="mt-2.5 min-h-[42px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
        >
          <option value="all">All Collections</option>
          {COLLECTIONS.map((col) => (
            <option key={col.id} value={col.id}>
              {col.title}
            </option>
          ))}
        </select>
      </div>

      {/* Availability & Sale */}
      <div className="border-t border-[var(--border-subtle)] pt-6">
        <h3 className="text-xs font-semibold text-[var(--text-primary)]">Availability</h3>
        <div className="mt-2.5 space-y-2.5">
          <label className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, inStockOnly: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
            />
            <span>In stock only</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={filters.onSaleOnly}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, onSaleOnly: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
            />
            <span>Seasonal offers only</span>
          </label>
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="border-t border-[var(--border-subtle)] pt-6">
        <h3 className="text-xs font-semibold text-[var(--text-primary)]">Rating</h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {[0, 4.7, 4.8, 4.9].map((threshold) => {
            const active = filters.minRating === threshold;
            return (
              <button
                key={threshold}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, minRating: threshold }))}
                className={`min-h-[36px] rounded-md border px-3 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {threshold === 0 ? 'Any' : `${threshold.toFixed(1)}+`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand Filter */}
      <div className="border-t border-[var(--border-subtle)] pt-6">
        <h3 className="text-xs font-semibold text-[var(--text-primary)]">Maker / Brand</h3>
        <div className="mt-2.5 space-y-2">
          {ALL_BRANDS.map((brand) => (
            <label key={brand} className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={filters.brands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Material Attributes */}
      <div className="border-t border-[var(--border-subtle)] pt-6">
        <h3 className="text-xs font-semibold text-[var(--text-primary)]">Material Attribute</h3>
        <div className="mt-2.5 space-y-2">
          {ALL_MATERIALS.map((mat) => (
            <label key={mat} className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={filters.materials.includes(mat)}
                onChange={() => toggleMaterial(mat)}
                className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
              />
              <span>{mat}</span>
            </label>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <div className="border-t border-[var(--border-subtle)] pt-5">
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[42px] w-full rounded-md border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-muted)]">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <button
              type="button"
              onClick={navigateHome}
              className="hover:text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              Home
            </button>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <button
              type="button"
              onClick={resetFilters}
              className="hover:text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              Shop
            </button>
          </li>
          {filters.category !== 'all' && (
            <>
              <li aria-hidden="true">/</li>
              <li className="text-[var(--text-primary)] font-medium">
                {getCategoryLabel(filters.category)}
              </li>
            </>
          )}
        </ol>
      </nav>

      {/* Page Heading & Search Bar */}
      <div className="mt-5 flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-8 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
            {filters.category !== 'all'
              ? getCategoryLabel(filters.category)
              : filters.collection !== 'all'
                ? filters.collection
                : 'Complete Catalog'}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Showing <span className="tabular-price font-semibold text-[var(--text-primary)]">{filteredProducts.length}</span>{' '}
            {filteredProducts.length === 1 ? 'object' : 'objects'} across curated departments.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-72">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <label htmlFor="catalog-inline-search" className="sr-only">
              Filter catalog by keyword
            </label>
            <input
              id="catalog-inline-search"
              type="search"
              value={filters.query}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, query: e.target.value }))
              }
              placeholder="Filter by title, brand, material..."
              className="min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] pr-3.5 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={filters.sort}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, sort: e.target.value as SortOption }))
              }
              className="min-h-[44px] rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="best-selling">Sort: Best Selling</option>
              <option value="highest-rated">Sort: Highest Rated</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] lg:hidden whitespace-nowrap"
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden min-h-[44px] items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] lg:inline-flex whitespace-nowrap"
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              <span>{sidebarCollapsed ? 'Show Filters' : 'Hide Filters'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Category Tabs */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setFilters((prev) => ({ ...prev, category: 'all' }))}
          className={`min-h-[38px] rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            filters.category === 'all'
              ? 'bg-[var(--accent)] text-white'
              : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((cat) => {
          const active = filters.category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                setFilters((prev) => ({ ...prev, category: cat.id as CategoryId }))
              }
              className={`min-h-[38px] rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Active Filters Summary */}
      {activeFilterCount > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--text-muted)]">Active filters:</span>
          {filters.collection !== 'all' && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, collection: 'all' }))}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[var(--bg-subtle)] px-2.5 text-[var(--text-primary)] hover:bg-[var(--border-subtle)]"
            >
              <span>Collection: {filters.collection}</span>
              <X size={12} aria-hidden="true" />
            </button>
          )}
          {filters.query.trim() && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, query: '' }))}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[var(--bg-subtle)] px-2.5 text-[var(--text-primary)] hover:bg-[var(--border-subtle)]"
            >
              <span>Search: {filters.query.trim()}</span>
              <X size={12} aria-hidden="true" />
            </button>
          )}
          {filters.brands.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => toggleBrand(brand)}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[var(--bg-subtle)] px-2.5 text-[var(--text-primary)] hover:bg-[var(--border-subtle)]"
            >
              <span>{brand}</span>
              <X size={12} aria-hidden="true" />
            </button>
          ))}
          {filters.materials.map((mat) => (
            <button
              key={mat}
              type="button"
              onClick={() => toggleMaterial(mat)}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[var(--bg-subtle)] px-2.5 text-[var(--text-primary)] hover:bg-[var(--border-subtle)]"
            >
              <span>{mat}</span>
              <X size={12} aria-hidden="true" />
            </button>
          ))}
          {filters.inStockOnly && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, inStockOnly: false }))}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[var(--bg-subtle)] px-2.5 text-[var(--text-primary)]"
            >
              <span>In stock</span>
              <X size={12} aria-hidden="true" />
            </button>
          )}
          {filters.onSaleOnly && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, onSaleOnly: false }))}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[var(--bg-subtle)] px-2.5 text-[var(--text-primary)]"
            >
              <span>Seasonal Offers</span>
              <X size={12} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="ml-1 font-medium text-[var(--accent-ink)] underline underline-offset-4"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Catalog Split */}
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        {!sidebarCollapsed && (
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              {FilterPanelContent}
            </div>
          </aside>
        )}

        {/* Product Grid */}
        <div className={sidebarCollapsed ? 'lg:col-span-12' : 'lg:col-span-9'}>
          {filteredProducts.length === 0 ? (
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-16 text-center">
              <p className="font-display text-2xl text-[var(--text-primary)]">
                No objects match your current filters
              </p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Adjust the price ceiling, clear a material filter, or return to the full catalog.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 min-h-[44px] rounded-md bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 ${
                sidebarCollapsed ? 'md:grid-cols-3 lg:grid-cols-4' : 'md:grid-cols-2 xl:grid-cols-3'
              }`}
            >
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter catalog"
            className="fixed inset-0 z-50 flex justify-end lg:hidden"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex h-full w-full max-w-sm flex-col bg-[var(--bg-surface)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
                <h2 className="font-display text-xl text-[var(--text-primary)]">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filter drawer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-[var(--bg-subtle)]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-5">{FilterPanelContent}</div>
              <div className="border-t border-[var(--border-subtle)] p-4">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="min-h-[46px] w-full rounded-md bg-[var(--accent)] text-sm font-medium text-white"
                >
                  Show {filteredProducts.length} Results
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
