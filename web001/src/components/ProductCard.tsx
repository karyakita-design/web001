import { Eye, Heart, Plus } from 'lucide-react';
import { Product } from '../types/commerce';
import { formatMoney, getCategoryLabel, useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const {
    wishlist,
    toggleWishlist,
    addToCart,
    navigateProduct,
    setQuickViewProductId,
  } = useStore();

  const isSaved = wishlist.includes(product.id);
  const discountPct = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <article className="group flex flex-col">
      <div className="relative overflow-hidden rounded-sm bg-[var(--bg-photo)]">
        <a
          href={`#product-${product.slug}`}
          onClick={(e) => {
            e.preventDefault();
            navigateProduct(product.id);
          }}
          className="block"
        >
          <ProductVisual
            src={product.image}
            illustrationKey={product.illustrationKey}
            alt={product.name}
            priority={priority}
            aspectClass="aspect-[4/3]"
            className="group-hover:[&_img]:scale-[1.035]"
          />
        </a>

        {/* Top-right accessible wishlist control */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors ${
            isSaved
              ? 'bg-[var(--bg-surface)] text-[var(--accent-ink)]'
              : 'bg-[var(--bg-surface)]/85 text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
          }`}
        >
          <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>

        {/* Bottom hover quick action bar */}
        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center gap-2 opacity-100 sm:translate-y-1.5 sm:opacity-0 transition-all duration-200 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-within:translate-y-0 sm:focus-within:opacity-100">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addToCart(product.id)}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-muted)]"
          >
            <Plus size={14} aria-hidden="true" />
            <span>{product.inStock ? 'Quick Add' : 'Sold Out'}</span>
          </button>

          <button
            type="button"
            onClick={() => setQuickViewProductId(product.id)}
            aria-label={`Quick preview ${product.name}`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <Eye size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Unboxed clean metadata and pricing */}
      <div className="mt-3.5 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span className="truncate">
              {getCategoryLabel(product.category)} · {product.brand}
            </span>
            <span className="tabular-price shrink-0">
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>

          <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-[var(--text-primary)]">
            <a
              href={`#product-${product.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigateProduct(product.id);
              }}
              className="hover:text-[var(--accent-ink)]"
            >
              {product.name}
            </a>
          </h3>
        </div>

        <div className="mt-2 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="tabular-price text-[15px] font-semibold text-[var(--text-primary)]">
              {formatMoney(product.price)}
            </span>
            {product.originalPrice && (
              <span className="tabular-price text-xs text-[var(--text-muted)] line-through">
                {formatMoney(product.originalPrice)}
              </span>
            )}
          </div>
          {discountPct > 0 ? (
            <span className="text-xs font-medium text-[var(--accent-ink)]">
              Save {discountPct}%
            </span>
          ) : !product.inStock ? (
            <span className="text-xs text-[var(--text-muted)]">Out of stock</span>
          ) : product.isNew ? (
            <span className="text-xs text-[var(--text-muted)]">New Edition</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
