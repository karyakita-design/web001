import { useState } from 'react';
import { Bookmark, Minus, Plus, Trash2, X } from 'lucide-react';
import { formatMoney, useStore } from '../context/StoreContext';
import { ProductVisual } from '../components/ProductVisual';

export function CartPage() {
  const {
    cart,
    savedForLater,
    cartCount,
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTax,
    cartGrandTotal,
    promoCode,
    promoMessage,
    getProductById,
    getVariantUnitPrice,
    updateCartQuantity,
    removeFromCart,
    saveItemForLater,
    moveSavedToCart,
    removeSavedItem,
    applyPromoCode,
    clearPromoCode,
    navigateCatalog,
    navigateCheckout,
    navigateProduct,
  } = useStore();

  const [codeInput, setCodeInput] = useState(promoCode);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyPromoCode(codeInput);
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs font-medium text-[var(--text-muted)]">Shopping Bag</p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
          Your Selection ({cartCount})
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="mt-10 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            Your shopping bag is currently empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
            Browse our departments to add electronics, tailored outerwear, stoneware lighting, or leather carry goods.
          </p>
          <button
            type="button"
            onClick={() => navigateCatalog()}
            className="mt-6 min-h-[46px] rounded-md bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-12">
          {/* Cart Items Column */}
          <div className="lg:col-span-8">
            <ul className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
              {cart.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                const variant =
                  product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
                const unitPrice = getVariantUnitPrice(product, variant.id);

                return (
                  <li
                    key={`${item.productId}-${item.variantId}`}
                    className="grid grid-cols-12 gap-4 py-6 first:pt-0 sm:gap-6"
                  >
                    <div className="col-span-4 sm:col-span-3">
                      <button
                        type="button"
                        onClick={() => navigateProduct(product.id)}
                        className="block w-full overflow-hidden rounded-sm"
                        aria-label={`Inspect ${product.name}`}
                      >
                        <ProductVisual
                          src={product.image}
                          illustrationKey={product.illustrationKey}
                          alt={product.name}
                          aspectClass="aspect-[4/3]"
                        />
                      </button>
                    </div>

                    <div className="col-span-8 flex flex-col justify-between sm:col-span-9">
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                        <div>
                          <p className="text-xs text-[var(--text-muted)]">
                            {product.brand} · {product.sku}
                          </p>
                          <h2 className="mt-0.5 text-base font-semibold text-[var(--text-primary)]">
                            <button
                              type="button"
                              onClick={() => navigateProduct(product.id)}
                              className="text-left hover:text-[var(--accent-ink)]"
                            >
                              {product.name}
                            </button>
                          </h2>
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            Edition: {variant.label}
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="tabular-price text-base font-semibold text-[var(--text-primary)]">
                            {formatMoney(unitPrice * item.quantity)}
                          </p>
                          <p className="tabular-price text-xs text-[var(--text-muted)]">
                            {formatMoney(unitPrice)} each
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex h-10 items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)]">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${product.name}`}
                            onClick={() =>
                              updateCartQuantity(item.productId, item.variantId, item.quantity - 1)
                            }
                            className="inline-flex h-full w-10 items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span className="tabular-price w-9 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${product.name}`}
                            onClick={() =>
                              updateCartQuantity(item.productId, item.variantId, item.quantity + 1)
                            }
                            className="inline-flex h-full w-10 items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-medium">
                          <button
                            type="button"
                            onClick={() => saveItemForLater(item.productId, item.variantId)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            <Bookmark size={14} aria-hidden="true" />
                            <span>Save for later</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.variantId)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--danger)]"
                          >
                            <Trash2 size={14} aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => navigateCatalog()}
                className="text-sm font-medium text-[var(--accent-ink)] hover:underline underline-offset-4"
              >
                Continue Shopping
              </button>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                Order Summary
              </h2>

              <form onSubmit={handlePromoSubmit} className="mt-5">
                <label
                  htmlFor="cart-promo-input"
                  className="block text-xs font-medium text-[var(--text-primary)]"
                >
                  Promo Code
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="cart-promo-input"
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="VELD10 or FREESHIP"
                    className="min-h-[42px] flex-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] uppercase placeholder:normal-case placeholder:text-[var(--text-muted)]"
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-md border border-[var(--border-strong)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Apply
                  </button>
                </div>
                {promoCode && (
                  <div className="mt-2 flex items-center justify-between text-xs text-[var(--accent-ink)]">
                    <span className="font-mono-code font-medium">Active: {promoCode}</span>
                    <button
                      type="button"
                      onClick={() => {
                        clearPromoCode();
                        setCodeInput('');
                      }}
                      className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X size={12} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                )}
                {promoMessage && (
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{promoMessage}</p>
                )}
                {!promoCode && !promoMessage && (
                  <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                    Demo codes: <span className="font-mono-code">VELD10</span> (10% off) or{' '}
                    <span className="font-mono-code">FREESHIP</span>.
                  </p>
                )}
              </form>

              <dl className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-5 text-sm">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <dt>Subtotal</dt>
                  <dd className="tabular-price font-medium text-[var(--text-primary)]">
                    {formatMoney(cartSubtotal)}
                  </dd>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-[var(--accent-ink)]">
                    <dt>Discount ({promoCode})</dt>
                    <dd className="tabular-price font-medium">
                      -{formatMoney(cartDiscount)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <dt>Shipping Estimate</dt>
                  <dd className="tabular-price text-[var(--text-primary)]">
                    {cartShipping === 0 ? 'Complimentary' : formatMoney(cartShipping)}
                  </dd>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <dt>Estimated Tax (8%)</dt>
                  <dd className="tabular-price text-[var(--text-primary)]">
                    {formatMoney(cartTax)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[var(--border-subtle)] pt-3 text-base font-semibold text-[var(--text-primary)]">
                  <dt>Grand Total</dt>
                  <dd className="tabular-price">{formatMoney(cartGrandTotal)}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={navigateCheckout}
                className="mt-6 min-h-[48px] w-full rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
              >
                Proceed to Checkout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Saved For Later Section */}
      {savedForLater.length > 0 && (
        <section className="mt-16 border-t border-[var(--border-subtle)] pt-10">
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            Saved for Later ({savedForLater.length})
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {savedForLater.map((item) => {
              const product = getProductById(item.productId);
              if (!product) return null;
              const variant =
                product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
              const unitPrice = getVariantUnitPrice(product, variant.id);

              return (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex flex-col justify-between rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="flex gap-4">
                    <div className="w-24 shrink-0 overflow-hidden rounded-sm">
                      <ProductVisual
                        src={product.image}
                        illustrationKey={product.illustrationKey}
                        alt={product.name}
                        aspectClass="aspect-[4/3]"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-semibold text-[var(--text-primary)]">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">{variant.label}</p>
                      <p className="tabular-price mt-1 text-sm font-semibold text-[var(--text-primary)]">
                        {formatMoney(unitPrice)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => moveSavedToCart(item.productId, item.variantId)}
                      className="min-h-[40px] flex-1 rounded-md bg-[var(--accent)] px-3 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
                    >
                      Move to Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSavedItem(item.productId, item.variantId)}
                      className="min-h-[40px] rounded-md border border-[var(--border-strong)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--danger)]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
