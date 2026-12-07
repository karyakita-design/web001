import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const {
    theme,
    toggleTheme,
    navigateHome,
    navigateCatalog,
    navigateCart,
    navigateAccount,
  } = useStore();

  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ type: 'idle' | 'error' | 'ok'; text: string }>({
    type: 'idle',
    text: '',
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setStatus({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    setStatus({
      type: 'ok',
      text: `Subscribed ${cleaned} to seasonal studio dispatches.`,
    });
    setEmail('');
  };

  return (
    <footer className="mt-24 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand & Newsletter Column */}
          <div className="lg:col-span-5">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                navigateHome();
              }}
              className="font-display text-2xl font-medium tracking-[-0.03em] text-[var(--text-primary)]"
            >
              VELD
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              Curated everyday electronics, outerwear, stoneware lighting, and carry goods selected for material longevity and calm design.
            </p>

            <form onSubmit={handleSubscribe} noValidate className="mt-6 max-w-md">
              <label
                htmlFor="footer-newsletter"
                className="block text-xs font-medium text-[var(--text-primary)]"
              >
                Studio Dispatch
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="min-h-[44px] flex-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] rounded-md bg-[var(--accent)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
                >
                  Subscribe
                </button>
              </div>
              {status.type !== 'idle' && (
                <p
                  role="status"
                  className={`mt-2 text-xs ${
                    status.type === 'error'
                      ? 'text-[var(--danger)]'
                      : 'text-[var(--accent-ink)]'
                  }`}
                >
                  {status.text}
                </p>
              )}
            </form>
          </div>

          {/* Departments Column */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Departments
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--text-secondary)]">
                {CATEGORIES.slice(0, 5).map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => navigateCatalog({ category: cat.id })}
                      className="hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Shopping & Account
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--text-secondary)]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateCatalog({ onSaleOnly: true })}
                    className="hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    Seasonal Offers
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={navigateCart}
                    className="hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    Shopping Bag
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateAccount('tracking')}
                    className="hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    Track Order
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateAccount('wishlist')}
                    className="hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    Saved Wishlist
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateAccount('addresses')}
                    className="hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    Delivery Addresses
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                Client Care & Display
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--text-secondary)]">
                <li>
                  <a
                    href="mailto:support@veld-goods.example"
                    className="hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    support@veld-goods.example
                  </a>
                </li>
                <li>
                  <span>Complimentary courier over $300</span>
                </li>
                <li>
                  <span>30-day studio return window</span>
                </li>
              </ul>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[var(--border-strong)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun size={14} aria-hidden="true" />
                      <span>Switch to Light Theme</span>
                    </>
                  ) : (
                    <>
                      <Moon size={14} aria-hidden="true" />
                      <span>Switch to Dark Theme</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>2026 VELD Curated Modern Goods. Interactive storefront demonstration.</p>
          <p>Demo checkout and simulated order tracking; no real charges are processed.</p>
        </div>
      </div>
    </footer>
  );
}
