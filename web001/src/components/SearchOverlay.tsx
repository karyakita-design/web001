import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, Search, Trash2, X } from 'lucide-react';
import { CATEGORIES, POPULAR_SEARCHES } from '../data/catalog';
import { formatMoney, getCategoryLabel, useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';

export function SearchOverlay() {
  const {
    isSearchOpen,
    setSearchOpen,
    products,
    recentSearches,
    recordSearch,
    clearRecentSearches,
    navigateCatalog,
    navigateProduct,
  } = useStore();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, setSearchOpen]);

  const trimmed = query.trim().toLowerCase();

  const matchingProducts = useMemo(() => {
    if (!trimmed) return products.slice(0, 4);
    return products.filter((product) => {
      const haystack = [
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
      return haystack.includes(trimmed);
    });
  }, [products, trimmed]);

  const matchingCategories = useMemo(() => {
    if (!trimmed) return CATEGORIES.slice(0, 5);
    return CATEGORIES.filter(
      (cat) =>
        cat.name.toLowerCase().includes(trimmed) ||
        cat.subcategories.some((s) => s.toLowerCase().includes(trimmed))
    );
  }, [trimmed]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (clean) {
      recordSearch(clean);
      navigateCatalog({ query: clean });
    } else {
      navigateCatalog();
    }
  };

  const applyQuickTerm = (term: string) => {
    setQuery(term);
    recordSearch(term);
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search catalog"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-12 sm:pt-20 backdrop-blur-md"
          onClick={() => setSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-5 py-4"
            >
              <Search size={18} className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              <label htmlFor="veld-global-search" className="sr-only">
                Search products, brands, or materials
              </label>
              <input
                ref={inputRef}
                id="veld-global-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search headphones, titanium watch, virgin wool, alabaster..."
                className="w-full bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search overlay"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </form>

            <div className="max-h-[72vh] overflow-y-auto p-5 sm:p-6">
              {!trimmed && (
                <div className="mb-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <div className="mb-2.5 flex items-center justify-between">
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        Recent Searches
                      </p>
                      {recentSearches.length > 0 && (
                        <button
                          type="button"
                          onClick={clearRecentSearches}
                          className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          <Trash2 size={12} aria-hidden="true" />
                          <span>Clear</span>
                        </button>
                      )}
                    </div>
                    {recentSearches.length === 0 ? (
                      <p className="text-sm text-[var(--text-muted)]">No recent searches yet.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {recentSearches.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => applyQuickTerm(term)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                          >
                            <Clock size={12} aria-hidden="true" className="text-[var(--text-muted)]" />
                            <span>{term}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="mb-2.5 text-xs font-medium text-[var(--text-muted)]">
                      Popular Searches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => applyQuickTerm(term)}
                          className="min-h-[36px] rounded-md bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--border-subtle)]"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {matchingCategories.length > 0 && (
                <div className="mb-6">
                  <p className="mb-2.5 text-xs font-medium text-[var(--text-muted)]">
                    Suggested Categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {matchingCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => navigateCatalog({ category: cat.id })}
                        className="min-h-[36px] rounded-md border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    {trimmed
                      ? `Matching Products (${matchingProducts.length})`
                      : 'Curated Highlights'}
                  </p>
                  {trimmed && matchingProducts.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        recordSearch(query.trim());
                        navigateCatalog({ query: query.trim() });
                      }}
                      className="text-xs font-medium text-[var(--accent-ink)] hover:underline underline-offset-4"
                    >
                      View all results in Catalog
                    </button>
                  )}
                </div>

                {matchingProducts.length === 0 ? (
                  <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-8 text-center">
                    <p className="font-display text-lg text-[var(--text-primary)]">
                      No objects match "{query.trim()}"
                    </p>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      Try searching by material like titanium, stoneware, wool, or browse a department.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        className="min-h-[40px] rounded-md border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        Clear Search
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateCatalog()}
                        className="min-h-[40px] rounded-md bg-[var(--accent)] px-4 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                      >
                        Browse All Products
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {matchingProducts.slice(0, 6).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (trimmed) recordSearch(query.trim());
                          navigateProduct(item.id);
                        }}
                        className="group flex items-center gap-3.5 rounded-md border border-[var(--border-subtle)] p-2.5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-canvas)]"
                      >
                        <div className="w-20 shrink-0 overflow-hidden rounded-sm">
                          <ProductVisual
                            src={item.image}
                            illustrationKey={item.illustrationKey}
                            alt={item.name}
                            aspectClass="aspect-[4/3]"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-[var(--text-muted)]">
                            {getCategoryLabel(item.category)} · {item.brand}
                          </p>
                          <p className="mt-0.5 truncate text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-ink)]">
                            {item.name}
                          </p>
                          <p className="tabular-price mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                            {formatMoney(item.price)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
