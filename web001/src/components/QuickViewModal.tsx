import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Minus, Plus, X } from 'lucide-react';
import { formatMoney, getCategoryLabel, useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';

export function QuickViewModal() {
  const {
    quickViewProductId,
    setQuickViewProductId,
    getProductById,
    getVariantUnitPrice,
    addToCart,
    wishlist,
    toggleWishlist,
    navigateProduct,
  } = useStore();

  const product = quickViewProductId ? getProductById(quickViewProductId) : undefined;
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (product) {
      const initial =
        product.variants.find((v) => v.inStock)?.id ?? product.variants[0]?.id ?? '';
      setSelectedVariantId(initial);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!quickViewProductId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewProductId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProductId, setQuickViewProductId]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = getVariantUnitPrice(product, activeVariant.id);
  const isSaved = wishlist.includes(product.id);

  return (
    <AnimatePresence>
      {quickViewProductId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view for ${product.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setQuickViewProductId(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] md:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => setQuickViewProductId(null)}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-md bg-[var(--bg-surface)]/90 text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <X size={18} aria-hidden="true" />
            </button>

            <div className="md:col-span-6">
              <ProductVisual
                src={product.image}
                illustrationKey={product.illustrationKey}
                alt={product.name}
                aspectClass="aspect-[4/3] md:aspect-auto md:h-full"
              />
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-6">
              <div>
                <p className="text-xs text-[var(--text-muted)]">
                  {getCategoryLabel(product.category)} · {product.brand} · {product.rating.toFixed(1)} ({product.reviewCount})
                </p>
                <h2 className="mt-2 font-display text-2xl font-medium text-[var(--text-primary)]">
                  {product.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-2.5">
                  <span className="tabular-price text-lg font-semibold text-[var(--text-primary)]">
                    {formatMoney(unitPrice)}
                  </span>
                  {product.originalPrice && (
                    <span className="tabular-price text-sm text-[var(--text-muted)] line-through">
                      {formatMoney(product.originalPrice)}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {product.summary}
                </p>

                <div className="mt-5">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                    Edition: <span className="text-[var(--text-primary)]">{activeVariant.label}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.variants.map((variant) => {
                      const active = variant.id === activeVariant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          disabled={!variant.inStock}
                          onClick={() => setSelectedVariantId(variant.id)}
                          className={`inline-flex min-h-[38px] items-center gap-2 rounded-md border px-3 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                              : 'border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                          } ${!variant.inStock ? 'opacity-45 line-through' : ''}`}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-black/15"
                            style={{ backgroundColor: variant.colorHex }}
                            aria-hidden="true"
                          />
                          <span>{variant.sizeOrEdition}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-5">
                <div className="flex items-center gap-3">
                  <div className="inline-flex h-11 items-center rounded-md border border-[var(--border-subtle)]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="inline-flex h-full w-10 items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <span className="tabular-price w-9 text-center text-sm font-medium">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                      className="inline-flex h-full w-10 items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!activeVariant.inStock}
                    onClick={() => {
                      addToCart(product.id, activeVariant.id, quantity, true);
                      setQuickViewProductId(null);
                    }}
                    className="flex-1 min-h-[44px] rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
                  >
                    {activeVariant.inStock ? 'Add to Bag' : 'Out of Stock'}
                  </button>

                  <button
                    type="button"
                    aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                    onClick={() => toggleWishlist(product.id)}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-md border transition-colors ${
                      isSaved
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => navigateProduct(product.id)}
                  className="w-full py-1 text-center text-xs font-medium text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                >
                  Open Full Product Specifications
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
