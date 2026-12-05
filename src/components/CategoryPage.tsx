import { categories, categoryHref, products } from '@/data/content';
import { ProductCard } from './Collection';

export default function CategoryPage({ categoryId }: { categoryId: string }) {
  const category = categories.find((c) => c.id === categoryId);
  const items = products.filter((p) => p.category === categoryId);

  return (
    <main className="pt-20">
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-8">
          <a href="#hero" className="text-sm text-gold-500 hover:text-charcoal-900 transition-colors duration-300">
            ← მთავარი
          </a>

          <div className="mt-8 flex gap-12">
            {/* გვერდითა მენიუ */}
            <aside className="w-56 shrink-0">
              <h2 className="text-xs tracking-[0.3em] uppercase text-gold-500">კატეგორიები</h2>
              <nav className="mt-5 flex flex-col gap-1 border-l border-gold-200">
                {categories.map((cat) => {
                  const active = cat.id === categoryId;
                  return (
                    <a
                      key={cat.id}
                      href={categoryHref(cat.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`-ml-px border-l-2 py-2.5 pl-5 text-[15px] transition-colors duration-300 ${
                        active
                          ? 'border-gold-400 text-charcoal-900'
                          : 'border-transparent text-charcoal-800/70 hover:text-gold-500'
                      }`}
                    >
                      {cat.name}
                    </a>
                  );
                })}
              </nav>
            </aside>

            {/* პროდუქცია */}
            <div className="min-w-0 flex-1">
              <h1 className="font-serif text-4xl text-charcoal-900">{category?.name ?? 'კატეგორია ვერ მოიძებნა'}</h1>
              <div className="mt-5 h-px w-16 bg-gold-300" />

              {items.length > 0 ? (
                <div key={categoryId} className="mt-10 grid grid-cols-2 gap-8 lg:grid-cols-3">
                  {items.map((product, i) => (
                    <ProductCard key={product.id} product={product} index={i} />
                  ))}
                </div>
              ) : (
                <p className="mt-10 rounded-[2rem] border border-gold-200/50 bg-cream-100 px-8 py-14 text-center text-charcoal-800/70">
                  ამ კატეგორიის სამკაულები მალე დაემატება.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
