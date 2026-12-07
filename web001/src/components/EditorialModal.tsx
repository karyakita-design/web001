import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { formatMoney, useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';

export function EditorialModal() {
  const { activeStory, setActiveStory, getProductById, navigateProduct } = useStore();

  useEffect(() => {
    if (!activeStory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveStory(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStory, setActiveStory]);

  if (!activeStory) return null;

  const linkedProducts = activeStory.featuredProductIds
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeStory.title}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        onClick={() => setActiveStory(null)}
      >
        <motion.article
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <button
            type="button"
            onClick={() => setActiveStory(null)}
            aria-label="Close journal article"
            className="sticky top-3 float-right mr-3 mt-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-md bg-[var(--bg-surface)]/95 text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <X size={18} aria-hidden="true" />
          </button>

          <div className="clear-both px-6 pt-2 pb-8 sm:px-8">
            <p className="text-xs text-[var(--text-muted)]">
              {activeStory.kicker} · {activeStory.date} · {activeStory.readTime}
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium leading-tight text-[var(--text-primary)]">
              {activeStory.title}
            </h2>

            <div className="mt-5 overflow-hidden rounded-sm">
              <ProductVisual
                src={activeStory.image}
                alt={activeStory.title}
                aspectClass="aspect-[16/10]"
              />
            </div>

            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {activeStory.body.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {linkedProducts.length > 0 && (
              <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Objects Mentioned in This Essay
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {linkedProducts.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateProduct(item.id)}
                      className="group rounded-md border border-[var(--border-subtle)] p-2 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-canvas)]"
                    >
                      <ProductVisual
                        src={item.image}
                        illustrationKey={item.illustrationKey}
                        alt={item.name}
                        aspectClass="aspect-[4/3]"
                        className="rounded-sm"
                      />
                      <p className="mt-2 line-clamp-1 text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-ink)]">
                        {item.name}
                      </p>
                      <p className="tabular-price mt-0.5 text-xs text-[var(--text-secondary)]">
                        {formatMoney(item.price)}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.article>
      </div>
    </AnimatePresence>
  );
}
