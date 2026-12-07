import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CATEGORIES, EDITORIAL_STORIES, PRODUCT_IMAGES } from '../data/catalog';
import { formatMoney, useStore } from '../context/StoreContext';
import { InteractiveStage } from '../components/InteractiveStage';
import { ProductCard } from '../components/ProductCard';
import { ProductVisual } from '../components/ProductVisual';

type DiscoveryTab = 'trending' | 'new' | 'best-sellers' | 'recent';

export function HomePage() {
  const {
    products,
    recentlyViewed,
    navigateCatalog,
    navigateProduct,
    setActiveStory,
  } = useStore();

  const [discoveryTab, setDiscoveryTab] = useState<DiscoveryTab>('trending');

  const heroProduct = products[0];
  const secondaryHeroProduct = products[1];
  const lampProduct = products[2];

  const discoveryProducts = useMemo(() => {
    if (discoveryTab === 'trending') {
      return products.filter((p) => p.isTrending).slice(0, 6);
    }
    if (discoveryTab === 'new') {
      return products.filter((p) => p.isNew).slice(0, 6);
    }
    if (discoveryTab === 'best-sellers') {
      return products.filter((p) => p.isBestSeller).slice(0, 6);
    }
    const recentList = recentlyViewed
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    return recentList.length > 0 ? recentList.slice(0, 6) : products.slice(0, 3);
  }, [discoveryTab, products, recentlyViewed]);

  const quietCollectionItems = useMemo(
    () => products.filter((p) => p.collection === 'Quiet Architecture').slice(0, 3),
    [products]
  );

  return (
    <div id="top" className="w-full">
      {/* 1. Editorial Asymmetric Hero */}
      <section className="mx-auto max-w-[1360px] px-4 pt-6 pb-16 sm:px-6 lg:px-10 lg:pt-10 lg:pb-24">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-5"
          >
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Autumn / Winter Curation · General Objects
              </p>

              <h1 className="mt-4 font-display text-[clamp(2.4rem,4.4vw,4rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[var(--text-primary)]">
                Everyday objects built with quiet architectural permanence.
              </h1>

              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[var(--text-secondary)]">
                A general commerce house bringing together machined acoustics, virgin wool outerwear, stoneware lighting, and full-grain carry goods in one calm catalog.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateCatalog({ collection: 'Quiet Architecture' })}
                  className="min-h-[46px] rounded-md bg-[var(--accent)] px-6 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
                >
                  Shop Autumn Edit
                </button>
                <button
                  type="button"
                  onClick={() => navigateCatalog()}
                  className="min-h-[46px] rounded-md border border-[var(--border-strong)] px-6 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
                >
                  Browse Full Catalog
                </button>
              </div>
            </div>

            {/* Secondary Editorial Inlay Card */}
            <button
              type="button"
              onClick={() => navigateProduct(secondaryHeroProduct.id)}
              className="group mt-10 flex items-center gap-4 border-t border-[var(--border-subtle)] pt-6 text-left"
            >
              <div className="w-24 shrink-0 overflow-hidden rounded-sm">
                <ProductVisual
                  src={secondaryHeroProduct.image}
                  alt={secondaryHeroProduct.name}
                  aspectClass="aspect-[4/3]"
                  className="group-hover:[&_img]:scale-[1.05]"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[var(--text-muted)]">
                  Material Study · {secondaryHeroProduct.material}
                </p>
                <p className="mt-1 truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-ink)]">
                  {secondaryHeroProduct.name}
                </p>
                <p className="tabular-price mt-0.5 text-sm text-[var(--text-secondary)]">
                  {formatMoney(secondaryHeroProduct.price)}
                </p>
              </div>
            </button>
          </motion.div>

          {/* Right Dominant Visual Anchor with subtle 3D stage tilt */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <InteractiveStage maxTilt={3.5} className="h-full">
              <div className="flex h-full flex-col overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <a
                  href={`#product-${heroProduct.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateProduct(heroProduct.id);
                  }}
                  className="group relative block flex-1 overflow-hidden"
                >
                  <ProductVisual
                    src={heroProduct.image}
                    alt={heroProduct.name}
                    priority
                    aspectClass="aspect-[4/3] lg:h-full lg:aspect-auto"
                    className="group-hover:[&_img]:scale-[1.025]"
                  />
                </a>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
                  <div>
                    <p className="font-mono-code text-[11px] text-[var(--text-muted)]">
                      Featured Piece · {heroProduct.sku}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                      {heroProduct.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="tabular-price text-sm font-semibold text-[var(--text-primary)]">
                      {formatMoney(heroProduct.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigateProduct(heroProduct.id)}
                      className="min-h-[40px] rounded-md border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] whitespace-nowrap"
                    >
                      Inspect Piece
                    </button>
                  </div>
                </div>
              </div>
            </InteractiveStage>
          </motion.div>
        </div>
      </section>

      {/* 2. Featured Categories (Asymmetric Architectural Grid, Zero Circular Icons) */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                01. Departments
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
                Curated across seven living categories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateCatalog()}
              className="self-start text-sm font-medium text-[var(--accent-ink)] hover:underline underline-offset-4 sm:self-auto"
            >
              View full directory
            </button>
          </div>

          {/* Row A: Two asymmetric anchor cards (7 / 5 split) */}
          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            {CATEGORIES.slice(0, 2).map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigateCatalog({ category: cat.id })}
                className={`group relative overflow-hidden rounded-sm text-left ${
                  idx === 0 ? 'lg:col-span-7' : 'lg:col-span-5'
                }`}
              >
                <ProductVisual
                  src={cat.image}
                  illustrationKey={cat.illustrationKey}
                  alt={cat.name}
                  aspectClass={idx === 0 ? 'aspect-[16/10]' : 'aspect-[4/3] lg:h-full lg:aspect-auto'}
                  className="group-hover:[&_img]:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="text-xs text-white/80">
                    {cat.subcategories.join(' · ')}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-medium">
                    {cat.name}
                  </h3>
                  <p className="mt-1 max-w-sm text-sm text-white/85">
                    {cat.shortDesc}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Row B: Three photography cards + Two compact companion tiles */}
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
            {CATEGORIES.slice(2, 5).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigateCatalog({ category: cat.id })}
                className="group relative overflow-hidden rounded-sm text-left lg:col-span-4"
              >
                <ProductVisual
                  src={cat.image}
                  illustrationKey={cat.illustrationKey}
                  alt={cat.name}
                  aspectClass="aspect-[4/3]"
                  className="group-hover:[&_img]:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-xs text-white/80">{cat.featuredCollection}</p>
                  <h3 className="mt-0.5 font-display text-xl font-medium">{cat.name}</h3>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {CATEGORIES.slice(5, 7).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigateCatalog({ category: cat.id })}
                className="group flex items-center gap-5 overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-left transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="w-28 shrink-0 overflow-hidden rounded-sm sm:w-36">
                  <ProductVisual
                    src={cat.image}
                    illustrationKey={cat.illustrationKey}
                    alt={cat.name}
                    aspectClass="aspect-[4/3]"
                    className="group-hover:[&_img]:scale-[1.05]"
                  />
                </div>
                <div className="min-w-0 pr-2">
                  <p className="text-xs text-[var(--text-muted)]">
                    {cat.subcategories.slice(0, 2).join(' · ')}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-ink)]">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)] line-clamp-2">
                    {cat.shortDesc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Trending & Curated Discovery Grid */}
      <section className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              02. Curated Discovery
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
              Objects in active rotation
            </h2>
          </div>

          {/* Interactive Discovery Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Filter curated homepage products"
            className="inline-flex flex-wrap items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
          >
            {(
              [
                { id: 'trending', label: 'Trending' },
                { id: 'new', label: 'New Arrivals' },
                { id: 'best-sellers', label: 'Best Sellers' },
                { id: 'recent', label: 'Recently Viewed' },
              ] as Array<{ id: DiscoveryTab; label: string }>
            ).map((tab) => {
              const active = discoveryTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDiscoveryTab(tab.id)}
                  className={`min-h-[38px] rounded-sm px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {discoveryProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => navigateCatalog()}
            className="min-h-[46px] rounded-md border border-[var(--border-strong)] px-7 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            Open Complete Catalog ({products.length} Pieces)
          </button>
        </div>
      </section>

      {/* 4. Featured Collection & Promotional Showcase (Inverted High-Contrast Editorial Band) */}
      <section
        id="collections"
        className="bg-[#131517] py-16 text-[#F3F3F0] lg:py-24"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <InteractiveStage maxTilt={3.5}>
                <div className="overflow-hidden rounded-sm">
                  <ProductVisual
                    src={PRODUCT_IMAGES.lamp}
                    alt="Quiet Architecture stoneware lighting collection"
                    aspectClass="aspect-[4/3]"
                  />
                </div>
              </InteractiveStage>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-[#9FA4AE]">
                03. Featured Collection · Seasonal Offer
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium leading-tight tracking-[-0.02em] text-white sm:text-5xl">
                Quiet Architecture for calm interiors.
              </h2>
              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#C2C6CE]">
                Raw stoneware, carved Spanish alabaster, and brushed aluminum instruments designed to strip visual clutter from desks and evening rooms. Apply code{' '}
                <span className="font-mono-code font-medium text-[#8CE0B5]">VELD10</span>{' '}
                at checkout for 10% off your seasonal order.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateCatalog({ collection: 'Quiet Architecture' })}
                  className="min-h-[46px] rounded-md bg-white px-6 text-sm font-semibold text-[#111214] transition-colors hover:bg-[#E7E7E2] whitespace-nowrap"
                >
                  Shop Quiet Architecture
                </button>
                <button
                  type="button"
                  onClick={() => navigateProduct(lampProduct.id)}
                  className="min-h-[46px] rounded-md border border-white/25 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
                >
                  Inspect Luma Lamp
                </button>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/12 pt-6">
                {quietCollectionItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateProduct(item.id)}
                    className="group text-left"
                  >
                    <p className="font-mono-code text-[11px] text-[#9FA4AE]">{item.sku}</p>
                    <p className="mt-1 line-clamp-1 text-xs font-medium text-white group-hover:text-[#8CE0B5]">
                      {item.name}
                    </p>
                    <p className="tabular-price mt-0.5 text-xs text-[#C2C6CE]">
                      {formatMoney(item.price)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Editorial Journal (Asymmetric 1 + 2 Story Layout) */}
      <section
        id="editorial-journal"
        className="mx-auto max-w-[1360px] px-4 pt-16 sm:px-6 lg:px-10 lg:pt-24"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              04. Journal & Shopping Guides
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl">
              Notes on materials, proportion, and daily care
            </h2>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Lead Editorial Story */}
          <article className="lg:col-span-7">
            <button
              type="button"
              onClick={() => setActiveStory(EDITORIAL_STORIES[0])}
              className="group block w-full text-left"
            >
              <div className="overflow-hidden rounded-sm">
                <ProductVisual
                  src={EDITORIAL_STORIES[0].image}
                  alt={EDITORIAL_STORIES[0].title}
                  aspectClass="aspect-[16/10]"
                  className="group-hover:[&_img]:scale-[1.03]"
                />
              </div>
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                {EDITORIAL_STORIES[0].kicker} · {EDITORIAL_STORIES[0].date} ·{' '}
                {EDITORIAL_STORIES[0].readTime}
              </p>
              <h3 className="mt-2 font-display text-2xl font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-ink)] sm:text-3xl">
                {EDITORIAL_STORIES[0].title}
              </h3>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                {EDITORIAL_STORIES[0].excerpt}
              </p>
              <span className="mt-3 inline-block text-xs font-semibold text-[var(--accent-ink)] underline underline-offset-4">
                Read Essay
              </span>
            </button>
          </article>

          {/* Secondary Stacked Stories */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5 lg:border-l lg:border-[var(--border-subtle)] lg:pl-8">
            {EDITORIAL_STORIES.slice(1).map((story) => (
              <article key={story.id}>
                <button
                  type="button"
                  onClick={() => setActiveStory(story)}
                  className="group grid grid-cols-12 items-start gap-4 text-left"
                >
                  <div className="col-span-5 overflow-hidden rounded-sm">
                    <ProductVisual
                      src={story.image}
                      alt={story.title}
                      aspectClass="aspect-[4/3]"
                      className="group-hover:[&_img]:scale-[1.04]"
                    />
                  </div>
                  <div className="col-span-7">
                    <p className="text-xs text-[var(--text-muted)]">
                      {story.kicker} · {story.readTime}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-medium leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-ink)]">
                      {story.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {story.excerpt}
                    </p>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
