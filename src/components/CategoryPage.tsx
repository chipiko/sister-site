import { useEffect, useState } from 'react';
import { categories, categoryHref } from '@/data/content';
import { useProducts } from '@/lib/products';
import { ui } from '@/data/ui';
import { useLang } from '@/lib/lang';
import { ProductCard } from './Collection';

export default function CategoryPage({ categoryId, itemId }: { categoryId: string; itemId: string | null }) {
  const { t } = useLang();
  const category = categories.find((c) => c.id === categoryId);
  const { products, loading } = useProducts();
  const items = products.filter((p) => p.category === categoryId);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  // მთავარი გვერდიდან კონკრეტულ ნივთზე დაჭერისას — მასთან ჩავიდეთ და რამდენიმე წამით მოვნიშნოთ.
  const focusReady = Boolean(itemId) && items.some((p) => p.id === itemId);
  useEffect(() => {
    if (!itemId) return;
    if (!focusReady) {
      window.scrollTo({ top: 0 });
      return;
    }
    const el = document.getElementById(`product-${itemId}`);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (el) {
      // მაშინვე გამოჩნდეს, ნელი გამოჩენის გარეშე
      if (el.parentElement) {
        el.parentElement.style.transition = 'none';
        el.parentElement.classList.add('is-visible');
      }
      if (el.getBoundingClientRect().bottom > window.innerHeight) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
      }
    }
    setHighlightId(itemId);
    const timer = window.setTimeout(() => setHighlightId(null), 2500);
    return () => window.clearTimeout(timer);
  }, [itemId, focusReady]);

  return (
    <main className="pt-16 lg:pt-20">
      <section className="py-10 lg:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <a href="#hero" className="text-sm text-gold-500 hover:text-charcoal-900 transition-colors duration-300">
            {t(ui.backHome)}
          </a>

          <div className="mt-6 flex flex-col gap-8 lg:mt-8 lg:flex-row lg:gap-12">
            {/* გვერდითა მენიუ (ტელეფონზე — ჰორიზონტალური ღილაკები) */}
            <aside className="lg:w-56 lg:shrink-0">
              <h2 className="hidden text-xs tracking-[0.3em] uppercase text-gold-500 lg:block">{t(ui.categories)}</h2>
              <nav className="flex flex-wrap gap-2 lg:mt-5 lg:flex-col lg:flex-nowrap lg:gap-1 lg:border-l lg:border-gold-200">
                {categories.map((cat) => {
                  const active = cat.id === categoryId;
                  return (
                    <a
                      key={cat.id}
                      href={categoryHref(cat.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors duration-300 lg:-ml-px lg:rounded-none lg:border-0 lg:border-l-2 lg:px-0 lg:py-2.5 lg:pl-5 lg:text-[15px] ${
                        active
                          ? 'border-gold-400 bg-gold-400 text-cream-50 lg:bg-transparent lg:text-charcoal-900'
                          : 'border-gold-200 text-charcoal-800/70 hover:text-gold-500 lg:border-transparent'
                      }`}
                    >
                      {t(cat.name)}
                    </a>
                  );
                })}
              </nav>
            </aside>

            {/* პროდუქცია */}
            <div className="min-w-0 flex-1">
              <h1 className="font-serif text-3xl lg:text-4xl text-charcoal-900">{category ? t(category.name) : t(ui.categoryNotFound)}</h1>
              <div className="mt-5 h-px w-16 bg-gold-300" />

              {items.length > 0 ? (
                <div key={categoryId} className="mt-8 lg:mt-10 grid auto-rows-fr grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                  {items.map((product, i) => (
                    <ProductCard key={product.id} product={product} index={i} highlighted={product.id === highlightId} />
                  ))}
                </div>
              ) : loading ? null : (
                <p className="mt-10 rounded-[2rem] border border-gold-200/50 bg-cream-100 px-8 py-14 text-center text-charcoal-800/70">
                  {t(ui.categoryEmpty)}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
