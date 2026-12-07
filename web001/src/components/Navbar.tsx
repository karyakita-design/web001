import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { CATEGORIES, COLLECTIONS } from '../data/catalog';
import { useStore, formatMoney } from '../context/StoreContext';
import { CategoryId } from '../types/commerce';
import { ProductVisual } from './ProductVisual';

export function Navbar() {
  const {
    page,
    cartCount,
    wishlist,
    products,
    navigateHome,
    navigateCatalog,
    navigateProduct,
    navigateAccount,
    setCartDrawerOpen,
    setSearchOpen,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredCat, setHoveredCat] = useState<CategoryId>('electronics');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileMenuOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMegaOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSearchOpen]);

  const activeCategoryMeta =
    CATEGORIES.find((cat) => cat.id === hoveredCat) ?? CATEGORIES[0];

  const featuredProductsForMega = products
    .filter((p) => p.category === hoveredCat)
    .slice(0, 2);

  const handleJournalNav = () => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
    if (page !== 'home') {
      navigateHome();
      window.setTimeout(() => {
        document.getElementById('editorial-journal')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById('editorial-journal')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      onMouseLeave={() => setMegaOpen(false)}
      className={`sticky top-0 z-40 w-full border-b transition-colors duration-200 ${
        scrolled
          ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/88 backdrop-blur-md'
          : 'border-transparent bg-[var(--bg-canvas)]'
      }`}
    >
      <div
        className={`mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10 transition-all duration-200 ${
          scrolled ? 'h-14' : 'h-16 sm:h-[72px]'
        }`}
      >
        {/* Zone 1: Single-line brand wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] lg:hidden"
          >
            {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setMegaOpen(false);
              setMobileMenuOpen(false);
              navigateHome();
            }}
            className="font-display text-2xl font-medium tracking-[-0.03em] text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            VELD
          </a>
        </div>

        {/* Zone 2: Primary single-line navigation links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              setMegaOpen(false);
              navigateCatalog();
            }}
            className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] ${
              page === 'catalog'
                ? 'text-[var(--text-primary)] underline underline-offset-8 decoration-[var(--accent-ink)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Shop
          </a>

          <button
            type="button"
            aria-expanded={megaOpen}
            aria-haspopup="true"
            onMouseEnter={() => setMegaOpen(true)}
            onClick={() => setMegaOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] ${
              megaOpen ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            <span>Categories</span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`}
            />
          </button>

          <a
            href="#collections"
            onClick={(e) => {
              e.preventDefault();
              setMegaOpen(false);
              navigateCatalog({ collection: 'Quiet Architecture' });
            }}
            className="text-sm font-medium text-[var(--text-secondary)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)]"
          >
            Collections
          </a>

          <a
            href="#editorial-journal"
            onClick={(e) => {
              e.preventDefault();
              handleJournalNav();
            }}
            className="text-sm font-medium text-[var(--text-secondary)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)]"
          >
            Journal
          </a>

          <a
            href="#account"
            onClick={(e) => {
              e.preventDefault();
              setMegaOpen(false);
              navigateAccount('profile');
            }}
            className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[var(--text-primary)] ${
              page === 'account'
                ? 'text-[var(--text-primary)] underline underline-offset-8 decoration-[var(--accent-ink)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Account
          </a>
        </nav>

        {/* Zone 3: Commerce utility actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              setSearchOpen(true);
            }}
            aria-label="Open product search"
            className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <Search size={18} aria-hidden="true" />
            <span className="hidden xl:inline whitespace-nowrap">Search</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              navigateAccount('wishlist');
            }}
            aria-label={`Open wishlist, ${wishlist.length} saved items`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            <Heart size={18} aria-hidden="true" />
            {wishlist.length > 0 && (
              <span className="tabular-price absolute top-1.5 right-1.5 text-[10px] font-semibold text-[var(--accent-ink)]">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              navigateAccount('profile');
            }}
            aria-label="Open user account dashboard"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] lg:hidden"
          >
            <User size={18} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              setCartDrawerOpen(true);
            }}
            aria-label={`Open shopping bag with ${cartCount} items`}
            className="inline-flex h-11 items-center gap-2 rounded-md bg-[var(--accent)] px-3.5 sm:px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
          >
            <ShoppingBag size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span className="tabular-price font-semibold">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="hidden lg:block border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <div className="mx-auto grid max-w-[1360px] grid-cols-12 gap-8 px-10 py-8">
              {/* Main categories list */}
              <div className="col-span-3 border-r border-[var(--border-subtle)] pr-6">
                <p className="mb-3 text-xs font-medium text-[var(--text-muted)]">
                  Departments
                </p>
                <ul className="space-y-1">
                  {CATEGORIES.map((cat) => (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredCat(cat.id)}
                        onFocus={() => setHoveredCat(cat.id)}
                        onClick={() => {
                          setMegaOpen(false);
                          navigateCatalog({ category: cat.id });
                        }}
                        className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                          hoveredCat === cat.id
                            ? 'bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span>{cat.name}</span>
                        <span className="tabular-price text-xs text-[var(--text-muted)]">
                          {products.filter((p) => p.category === cat.id).length}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Subcategories & Featured Collection */}
              <div className="col-span-4 flex flex-col justify-between">
                <div>
                  <p className="mb-3 text-xs font-medium text-[var(--text-muted)]">
                    {activeCategoryMeta.name} Subcategories
                  </p>
                  <ul className="space-y-2.5">
                    {activeCategoryMeta.subcategories.map((sub) => (
                      <li key={sub}>
                        <button
                          type="button"
                          onClick={() => {
                            setMegaOpen(false);
                            navigateCatalog({
                              category: activeCategoryMeta.id,
                              query: sub,
                            });
                          }}
                          className="text-sm text-[var(--text-primary)] hover:text-[var(--accent-ink)] hover:underline underline-offset-4"
                        >
                          {sub}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {activeCategoryMeta.shortDesc}
                  </p>
                </div>

                <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
                  <p className="text-xs text-[var(--text-muted)]">Featured Collection</p>
                  <button
                    type="button"
                    onClick={() => {
                      setMegaOpen(false);
                      navigateCatalog({ collection: activeCategoryMeta.featuredCollection });
                    }}
                    className="mt-1 font-display text-lg font-medium text-[var(--text-primary)] hover:text-[var(--accent-ink)]"
                  >
                    {activeCategoryMeta.featuredCollection}
                  </button>
                </div>
              </div>

              {/* Featured Product Thumbnails */}
              <div className="col-span-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    Selected in {activeCategoryMeta.name}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMegaOpen(false);
                      navigateCatalog({ category: activeCategoryMeta.id });
                    }}
                    className="text-xs font-medium text-[var(--accent-ink)] hover:underline underline-offset-4"
                  >
                    View all {activeCategoryMeta.name}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {featuredProductsForMega.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMegaOpen(false);
                        navigateProduct(item.id);
                      }}
                      className="group text-left"
                    >
                      <div className="overflow-hidden rounded-sm">
                        <ProductVisual
                          src={item.image}
                          illustrationKey={item.illustrationKey}
                          alt={item.name}
                          aspectClass="aspect-[4/3]"
                          className="group-hover:[&_img]:scale-[1.04]"
                        />
                      </div>
                      <p className="mt-2.5 text-sm font-medium text-[var(--text-primary)] line-clamp-1 group-hover:text-[var(--accent-ink)]">
                        {item.name}
                      </p>
                      <p className="tabular-price mt-0.5 text-xs text-[var(--text-secondary)]">
                        {formatMoney(item.price)}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5 lg:hidden"
          >
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigateHome();
                }}
                className="flex min-h-[44px] w-full items-center rounded-md px-3 text-left text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigateCatalog();
                }}
                className="flex min-h-[44px] w-full items-center rounded-md px-3 text-left text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Shop All Products
              </button>
              <button
                type="button"
                onClick={handleJournalNav}
                className="flex min-h-[44px] w-full items-center rounded-md px-3 text-left text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Editorial Journal
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigateAccount('profile');
                }}
                className="flex min-h-[44px] w-full items-center rounded-md px-3 text-left text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Account & Orders
              </button>
            </div>

            <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
              <p className="mb-2 px-3 text-xs font-medium text-[var(--text-muted)]">
                Categories
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigateCatalog({ category: cat.id });
                    }}
                    className="flex min-h-[44px] items-center rounded-md px-3 text-left text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
              <p className="mb-2 px-3 text-xs font-medium text-[var(--text-muted)]">
                Collections
              </p>
              <div className="flex flex-wrap gap-2 px-3">
                {COLLECTIONS.slice(0, 4).map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigateCatalog({ collection: col.id });
                    }}
                    className="min-h-[40px] rounded-md border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    {col.title}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
