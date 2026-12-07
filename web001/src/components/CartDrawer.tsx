import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatMoney, useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';

export function CartDrawer() {
  const {
    isCartDrawerOpen,
    setCartDrawerOpen,
    cart,
    cartCount,
    cartSubtotal,
    cartShipping,
    getProductById,
    getVariantUnitPrice,
    updateCartQuantity,
    removeFromCart,
    saveItemForLater,
    navigateCart,
    navigateCheckout,
    navigateCatalog,
    navigateProduct,
  } = useStore();

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartDrawerOpen, setCartDrawerOpen]);

  const freeShippingThreshold = 300;
  const remainingForFreeShip = Math.max(0, freeShippingThreshold - cartSubtotal);

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setCartDrawerOpen(false)}
            className="fixed inset-0 bg-black/45"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={18} aria-hidden="true" className="text-[var(--text-primary)]" />
                <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
                  Shopping Bag ({cartCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close shopping bag"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {cart.length > 0 && (
              <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-6 py-3">
                <p className="text-xs text-[var(--text-secondary)]">
                  {remainingForFreeShip === 0
                    ? 'Complimentary tracked courier shipping unlocked.'
                    : `Add ${formatMoney(remainingForFreeShip)} more for complimentary tracked shipping.`}
                </p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                  <div
                    className="h-full bg-[var(--accent)] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (cartSubtotal / freeShippingThreshold) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <p className="font-display text-2xl text-[var(--text-primary)]">
                    Your bag is empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[var(--text-secondary)]">
                    Explore our curated electronics, outerwear, stoneware lighting, and everyday carry.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigateCatalog();
                    }}
                    className="mt-6 min-h-[44px] rounded-md bg-[var(--accent)] px-6 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
                  >
                    Browse Catalog
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border-subtle)]">
                  {cart.map((item) => {
                    const product = getProductById(item.productId);
                    if (!product) return null;
                    const variant =
                      product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
                    const unitPrice = getVariantUnitPrice(product, variant.id);

                    return (
                      <li
                        key={`${item.productId}-${item.variantId}`}
                        className="flex gap-4 py-5 first:pt-0"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setCartDrawerOpen(false);
                            navigateProduct(product.id);
                          }}
                          className="w-24 shrink-0 overflow-hidden rounded-sm"
                          aria-label={`View ${product.name}`}
                        >
                          <ProductVisual
                            src={product.image}
                            illustrationKey={product.illustrationKey}
                            alt={product.name}
                            aspectClass="aspect-[4/3]"
                          />
                        </button>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setCartDrawerOpen(false);
                                  navigateProduct(product.id);
                                }}
                                className="text-left text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-ink)]"
                              >
                                {product.name}
                              </button>
                              <span className="tabular-price shrink-0 text-sm font-semibold text-[var(--text-primary)]">
                                {formatMoney(unitPrice * item.quantity)}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                              {variant.label}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-md border border-[var(--border-subtle)]">
                              <button
                                type="button"
                                aria-label={`Decrease quantity for ${product.name}`}
                                onClick={() =>
                                  updateCartQuantity(item.productId, item.variantId, item.quantity - 1)
                                }
                                className="inline-flex h-8 w-8 items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                              >
                                <Minus size={13} aria-hidden="true" />
                              </button>
                              <span className="tabular-price w-8 text-center text-xs font-medium text-[var(--text-primary)]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity for ${product.name}`}
                                onClick={() =>
                                  updateCartQuantity(item.productId, item.variantId, item.quantity + 1)
                                }
                                className="inline-flex h-8 w-8 items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                              >
                                <Plus size={13} aria-hidden="true" />
                              </button>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => saveItemForLater(item.productId, item.variantId)}
                                aria-label={`Save ${product.name} for later`}
                                title="Save for later"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                              >
                                <Bookmark size={14} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.productId, item.variantId)}
                                aria-label={`Remove ${product.name} from bag`}
                                title="Remove"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                              >
                                <Trash2 size={14} aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-5">
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between text-[var(--text-secondary)]">
                    <span>Subtotal</span>
                    <span className="tabular-price font-medium text-[var(--text-primary)]">
                      {formatMoney(cartSubtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[var(--text-secondary)]">
                    <span>Estimated Shipping</span>
                    <span className="tabular-price text-[var(--text-primary)]">
                      {cartShipping === 0 ? 'Complimentary' : formatMoney(cartShipping)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={navigateCart}
                    className="min-h-[44px] rounded-md border border-[var(--border-strong)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
                  >
                    View Bag
                  </button>
                  <button
                    type="button"
                    onClick={navigateCheckout}
                    className="min-h-[44px] rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
