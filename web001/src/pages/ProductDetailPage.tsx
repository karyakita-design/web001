import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Heart, Minus, Plus, RotateCw, ZoomIn } from 'lucide-react';
import { formatMoney, getCategoryLabel, useStore } from '../context/StoreContext';
import { InteractiveStage } from '../components/InteractiveStage';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';

type DetailTab = 'specs' | 'care' | 'shipping' | 'reviews';

export function ProductDetailPage() {
  const {
    activeProductId,
    products,
    getProductById,
    getVariantUnitPrice,
    addToCart,
    addReview,
    wishlist,
    toggleWishlist,
    navigateHome,
    navigateCatalog,
    navigateCheckout,
  } = useStore();

  const product = getProductById(activeProductId) ?? products[0];

  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    () => product.variants.find((v) => v.inStock)?.id ?? product.variants[0].id
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('specs');
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [tiltMode, setTiltMode] = useState(false);
  const [addedPulse, setAddedPulse] = useState(false);

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    setActiveFrameIdx(0);
    setSelectedVariantId(
      product.variants.find((v) => v.inStock)?.id ?? product.variants[0].id
    );
    setQuantity(1);
    setZoomActive(false);
    setActiveTab('specs');
  }, [product]);

  const activeFrame = product.gallery[activeFrameIdx] ?? product.gallery[0];
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = getVariantUnitPrice(product, activeVariant.id);
  const isSaved = wishlist.includes(product.id);

  const relatedProducts = useMemo(() => {
    return products
      .filter((p) => p.id !== product.id)
      .sort((a, b) => {
        const scoreA =
          (a.category === product.category ? 2 : 0) +
          (a.collection === product.collection ? 1 : 0);
        const scoreB =
          (b.category === product.category ? 2 : 0) +
          (b.collection === product.collection ? 1 : 0);
        return scoreB - scoreA;
      })
      .slice(0, 3);
  }, [products, product]);

  const handleAddToBag = () => {
    addToCart(product.id, activeVariant.id, quantity, true);
    setAddedPulse(true);
    window.setTimeout(() => setAddedPulse(false), 1400);
  };

  const handleBuyNow = () => {
    addToCart(product.id, activeVariant.id, quantity, false);
    navigateCheckout();
  };

  const handleMouseMoveZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewTitle.trim() || !reviewBody.trim()) {
      setReviewError('Complete your name, review headline, and note before submitting.');
      return;
    }
    setReviewError('');
    addReview(product.id, {
      author: reviewAuthor.trim(),
      title: reviewTitle.trim(),
      body: reviewBody.trim(),
      rating: reviewRating,
    });
    setReviewAuthor('');
    setReviewTitle('');
    setReviewBody('');
    setReviewRating(5);
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 pb-24 sm:px-6 lg:px-10 lg:py-12 lg:pb-16">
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
              onClick={() => navigateCatalog({ category: product.category })}
              className="hover:text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              {getCategoryLabel(product.category)}
            </button>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-[var(--text-primary)]">{product.name}</li>
        </ol>
      </nav>

      {/* Main Two-Column PDP Split */}
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Gallery Column */}
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono-code text-xs text-[var(--text-muted)]">
              {activeFrame.label}
            </span>
            <div className="flex items-center gap-2">
              {activeFrame.src && (
                <button
                  type="button"
                  onClick={() => {
                    setTiltMode(false);
                    setZoomActive((z) => !z);
                  }}
                  aria-pressed={zoomActive}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors ${
                    zoomActive
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <ZoomIn size={14} aria-hidden="true" />
                  <span>{zoomActive ? 'Exit Zoom' : 'Inspect Zoom'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setZoomActive(false);
                  setTiltMode((t) => !t);
                }}
                aria-pressed={tiltMode}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors ${
                  tiltMode
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <RotateCw size={14} aria-hidden="true" />
                <span>{tiltMode ? '3D Tilt Active' : '3D Stage'}</span>
              </button>
            </div>
          </div>

          <InteractiveStage maxTilt={tiltMode ? 6.5 : 0}>
            <div
              onMouseMove={handleMouseMoveZoom}
              onClick={() => activeFrame.src && !tiltMode && setZoomActive((z) => !z)}
              className={`relative overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-photo)] ${
                activeFrame.src && !tiltMode
                  ? zoomActive
                    ? 'cursor-zoom-out'
                    : 'cursor-zoom-in'
                  : ''
              }`}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFrame.id}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.35 }}
                  transition={{ duration: 0.22 }}
                  style={
                    zoomActive
                      ? {
                          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                          transform: 'scale(1.85)',
                          transition: 'transform 120ms ease-out',
                        }
                      : undefined
                  }
                >
                  <ProductVisual
                    src={activeFrame.src}
                    illustrationKey={activeFrame.illustrationKey}
                    alt={`${product.name}, ${activeFrame.label}`}
                    cropClass={activeFrame.cropClass ?? 'object-center'}
                    priority
                    aspectClass="aspect-[4/3]"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </InteractiveStage>

          <p className="mt-2.5 text-xs text-[var(--text-muted)]">{activeFrame.caption}</p>

          {/* Thumbnail Navigation */}
          {product.gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {product.gallery.map((frame, index) => {
                const active = index === activeFrameIdx;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => {
                      setActiveFrameIdx(index);
                      setZoomActive(false);
                    }}
                    className={`overflow-hidden rounded-sm border text-left transition-colors ${
                      active
                        ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                        : 'border-[var(--border-subtle)] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <ProductVisual
                      src={frame.src}
                      illustrationKey={frame.illustrationKey}
                      alt={frame.label}
                      cropClass={frame.cropClass ?? 'object-center'}
                      aspectClass="aspect-[4/3]"
                    />
                    <span className="block truncate bg-[var(--bg-surface)] px-2 py-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      {frame.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>
                {getCategoryLabel(product.category)} · {product.brand}
              </span>
              <span className="font-mono-code">{product.sku}</span>
            </div>

            <h1 className="mt-2.5 font-display text-3xl font-medium leading-tight tracking-[-0.02em] text-[var(--text-primary)]">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('reviews');
                  document.getElementById('pdp-tabs')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="tabular-price font-medium text-[var(--text-primary)] hover:text-[var(--accent-ink)] hover:underline underline-offset-4"
              >
                {product.rating.toFixed(1)} / 5.0 ({product.reviewCount} reviews)
              </button>
              <span aria-hidden="true" className="text-[var(--text-muted)]">
                ·
              </span>
              <span
                className={
                  activeVariant.inStock
                    ? 'font-medium text-[var(--accent-ink)]'
                    : 'font-medium text-[var(--danger)]'
                }
              >
                {activeVariant.inStock ? 'In Stock' : 'Currently Out of Stock'}
              </span>
            </div>

            {/* Dynamic Price Block */}
            <div className="mt-5 flex items-baseline gap-3 border-y border-[var(--border-subtle)] py-4">
              <span className="tabular-price text-2xl font-semibold text-[var(--text-primary)]">
                {formatMoney(unitPrice)}
              </span>
              {product.originalPrice && (
                <>
                  <span className="tabular-price text-base text-[var(--text-muted)] line-through">
                    {formatMoney(product.originalPrice + (activeVariant.priceDelta ?? 0))}
                  </span>
                  <span className="text-xs font-semibold text-[var(--accent-ink)]">
                    Save {formatMoney(product.originalPrice - product.price)}
                  </span>
                </>
              )}
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {product.description}
            </p>

            {/* Variant Selector */}
            <div className="mt-6">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Selected Edition:{' '}
                <span className="font-normal text-[var(--text-secondary)]">
                  {activeVariant.label}
                </span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`inline-flex min-h-[42px] items-center gap-2 rounded-md border px-3.5 text-xs font-medium transition-colors ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      } ${!variant.inStock ? 'opacity-55' : ''}`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: variant.colorHex }}
                        aria-hidden="true"
                      />
                      <span>{variant.sizeOrEdition}</span>
                      {variant.priceDelta !== 0 && (
                        <span className="tabular-price text-[11px] text-[var(--text-muted)]">
                          ({variant.priceDelta > 0 ? `+${formatMoney(variant.priceDelta)}` : formatMoney(variant.priceDelta)})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Action Buttons */}
            <div className="mt-7 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-12 items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="inline-flex h-full w-11 items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <Minus size={15} aria-hidden="true" />
                  </button>
                  <span className="tabular-price w-10 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="inline-flex h-full w-11 items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <Plus size={15} aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!activeVariant.inStock}
                  onClick={handleAddToBag}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {addedPulse ? (
                    <>
                      <Check size={16} aria-hidden="true" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <span>
                      {activeVariant.inStock
                        ? `Add to Bag · ${formatMoney(unitPrice * quantity)}`
                        : 'Out of Stock'}
                    </span>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-12 gap-3">
                <button
                  type="button"
                  disabled={!activeVariant.inStock}
                  onClick={handleBuyNow}
                  className="col-span-9 min-h-[46px] rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] disabled:opacity-50"
                >
                  Buy Now
                </button>
                <button
                  type="button"
                  aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                  onClick={() => toggleWishlist(product.id)}
                  className={`col-span-3 inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors ${
                    isSaved
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
                  <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>

            {/* Quiet Logistics Note */}
            <div className="mt-6 space-y-1.5 border-t border-[var(--border-subtle)] pt-5 text-xs text-[var(--text-secondary)]">
              <p>{product.shippingNote}</p>
              <p>{product.returnNote}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabbed Additional Information */}
      <section id="pdp-tabs" className="mt-16 border-t border-[var(--border-subtle)] pt-12">
        <div
          role="tablist"
          aria-label="Product information sections"
          className="flex gap-2 overflow-x-auto border-b border-[var(--border-subtle)] pb-3"
        >
          {(
            [
              { id: 'specs', label: 'Specifications' },
              { id: 'care', label: 'Details & Care' },
              { id: 'shipping', label: 'Shipping & Returns' },
              { id: 'reviews', label: `Customer Reviews (${product.reviews.length})` },
            ] as Array<{ id: DetailTab; label: string }>
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[40px] rounded-md px-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8">
          {activeTab === 'specs' && (
            <div className="max-w-3xl divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {product.specs.map((row) => (
                <div
                  key={row.label}
                  className="grid gap-2 py-3.5 text-sm sm:grid-cols-12"
                >
                  <span className="font-medium text-[var(--text-muted)] sm:col-span-4">
                    {row.label}
                  </span>
                  <span className="tabular-price text-[var(--text-primary)] sm:col-span-8">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'care' && (
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                Material Care & Longevity
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Primary material: {product.material}. Designed for repairability and quiet daily patina.
              </p>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {product.careNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="grid max-w-4xl gap-8 sm:grid-cols-2">
              <div>
                <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
                  Shipping & Dispatch
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {product.shippingNote} Orders over $300 receive complimentary tracked courier delivery. Express air shipping is available during checkout.
                </p>
              </div>
              <div>
                <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
                  Return Policy
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {product.returnNote} Initiate returns directly from your Account Order History within 30 days of delivery.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                {product.reviews.length === 0 ? (
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
                    <p className="font-display text-xl text-[var(--text-primary)]">
                      No reviews written yet
                    </p>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      Share your first impression of {product.name} using the form beside this panel.
                    </p>
                  </div>
                ) : (
                  product.reviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="border-b border-[var(--border-subtle)] pb-6 last:border-b-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {rev.author}
                        </span>
                        <span className="tabular-price">
                          Rated {rev.rating}.0 / 5 · {rev.date}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-[var(--text-primary)]">
                        {rev.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {rev.body}
                      </p>
                    </article>
                  ))
                )}
              </div>

              <div className="lg:col-span-5">
                <form
                  onSubmit={handleReviewSubmit}
                  noValidate
                  className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                >
                  <h2 className="font-display text-xl font-medium text-[var(--text-primary)]">
                    Write a Product Review
                  </h2>

                  <div className="mt-4 space-y-4">
                    <div>
                      <span className="block text-xs font-medium text-[var(--text-primary)]">
                        Rating
                      </span>
                      <div className="mt-1.5 flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className={`min-h-[38px] min-w-[40px] rounded-md border text-xs font-semibold transition-colors ${
                              reviewRating === star
                                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                                : 'border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                            }`}
                          >
                            {star}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="review-author"
                        className="block text-xs font-medium text-[var(--text-primary)]"
                      >
                        Your Name
                      </label>
                      <input
                        id="review-author"
                        type="text"
                        value={reviewAuthor}
                        onChange={(e) => setReviewAuthor(e.target.value)}
                        placeholder="e.g. Nadia H."
                        className="mt-1.5 min-h-[42px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="review-title"
                        className="block text-xs font-medium text-[var(--text-primary)]"
                      >
                        Headline
                      </label>
                      <input
                        id="review-title"
                        type="text"
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        placeholder="Summarize your experience"
                        className="mt-1.5 min-h-[42px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="review-body"
                        className="block text-xs font-medium text-[var(--text-primary)]"
                      >
                        Review Note
                      </label>
                      <textarea
                        id="review-body"
                        rows={3}
                        value={reviewBody}
                        onChange={(e) => setReviewBody(e.target.value)}
                        placeholder="Notes on build quality, fit, or daily utility..."
                        className="mt-1.5 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    {reviewError && (
                      <p role="alert" className="text-xs font-medium text-[var(--danger)]">
                        {reviewError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="min-h-[44px] w-full rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
                    >
                      Publish Review
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      <section className="mt-16 border-t border-[var(--border-subtle)] pt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">Companion Objects</p>
            <h2 className="mt-1.5 font-display text-2xl font-medium text-[var(--text-primary)] sm:text-3xl">
              Related in this curation
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateCatalog({ category: product.category })}
            className="text-sm font-medium text-[var(--accent-ink)] hover:underline underline-offset-4"
          >
            Browse department
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      {/* Mobile Sticky Bottom Buy Bar (compact 60px) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex h-[60px] items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[var(--text-primary)]">
            {product.name}
          </p>
          <p className="tabular-price text-sm font-semibold text-[var(--text-primary)]">
            {formatMoney(unitPrice)}
          </p>
        </div>
        <button
          type="button"
          disabled={!activeVariant.inStock}
          onClick={handleAddToBag}
          className="min-h-[42px] shrink-0 rounded-md bg-[var(--accent)] px-5 text-xs font-semibold text-white disabled:opacity-50"
        >
          {activeVariant.inStock ? 'Add to Bag' : 'Sold Out'}
        </button>
      </div>
    </div>
  );
}
