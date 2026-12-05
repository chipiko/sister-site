import { products } from '@/data/content';
import { useAuth } from '@/lib/auth';
import { ProductCard } from './Collection';

export default function FavoritesPage() {
  const { user, ready, favorites, openAuth } = useAuth();
  const items = products.filter((p) => favorites.has(p.id));

  let body;
  if (!ready) {
    body = null;
  } else if (!user) {
    body = (
      <div className="mt-10 rounded-[2rem] border border-gold-200/50 bg-cream-100 px-8 py-14 text-center">
        <p className="text-charcoal-800/70">რჩეულების სანახავად შედით ანგარიშში.</p>
        <button
          type="button"
          onClick={openAuth}
          className="mt-6 rounded-full bg-charcoal-900 px-8 py-3 text-cream-50 hover:bg-gold-500 transition-colors duration-300"
        >
          შესვლა / რეგისტრაცია
        </button>
      </div>
    );
  } else if (items.length === 0) {
    body = (
      <p className="mt-10 rounded-[2rem] border border-gold-200/50 bg-cream-100 px-8 py-14 text-center text-charcoal-800/70">
        ჯერ არაფერი შეგინახავთ. დააჭირეთ ♡ ნიშანს სამკაულზე და ის აქ გამოჩნდება.
      </p>
    );
  } else {
    body = (
      <div className="mt-8 lg:mt-10 grid auto-rows-fr grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {items.map((product, i) => (
          <ProductCard key={product.id} product={product} index={i} />
        ))}
      </div>
    );
  }

  return (
    <main className="pt-16 lg:pt-20">
      <section className="py-10 lg:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <a href="#hero" className="text-sm text-gold-500 hover:text-charcoal-900 transition-colors duration-300">
            ← მთავარი
          </a>
          <h1 className="mt-8 font-serif text-3xl lg:text-4xl text-charcoal-900">ჩემი რჩეულები</h1>
          <div className="mt-5 h-px w-16 bg-gold-300" />
          {body}
        </div>
      </section>
    </main>
  );
}
