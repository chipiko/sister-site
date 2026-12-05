import { Check, Heart, ShoppingBag } from 'lucide-react';
import { formatPrice, productHref, type Product } from '@/data/content';
import { useProducts } from '@/lib/products';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { useLang } from '@/lib/lang';
import { ui } from '@/data/ui';
import ImagePlaceholder from './ImagePlaceholder';
import Reveal from './Reveal';

function FavoriteButton({ productId }: { productId: string }) {
  const { favorites, toggleFavorite } = useAuth();
  const { t } = useLang();
  const active = favorites.has(productId);
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(productId)}
      aria-pressed={active}
      aria-label={t(active ? ui.removeFavorite : ui.addFavorite)}
      title={t(active ? ui.removeFavorite : ui.addFavorite)}
      className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-cream-50/90 text-charcoal-800 shadow-sm hover:scale-110 hover:text-gold-500 transition-all duration-300"
    >
      <Heart size={18} className={active ? 'fill-gold-400 text-gold-400' : ''} />
    </button>
  );
}

function AddToCartButton({ productId }: { productId: string }) {
  const { has, add } = useCart();
  const { t } = useLang();
  const inCart = has(productId);
  return (
    <button
      type="button"
      onClick={() => (inCart ? (window.location.hash = '#/cart') : add(productId))}
      className={`relative z-10 ml-auto inline-flex shrink-0 items-center gap-1.5 self-center rounded-full border px-4 py-2 text-sm transition-colors duration-300 ${
        inCart
          ? 'border-sage-500 bg-sage-100 text-charcoal-800 hover:bg-sage-300/50'
          : 'border-charcoal-900 bg-charcoal-900 text-cream-50 hover:border-gold-500 hover:bg-gold-500'
      }`}
    >
      {inCart ? <Check size={16} /> : <ShoppingBag size={16} />}
      {t(inCart ? ui.inCart : ui.addToCart)}
    </button>
  );
}

/**
 * ნივთის ბარათი.
 * `linked` — მთელი ბარათი დასაჭერია და ნივთის კატეგორიაში გადადის (გულის ღილაკი ცალკე მუშაობს).
 * `highlighted` — ბარათი მოინიშნება (როცა მთავარი გვერდიდან ამ ნივთზე დააჭირეს).
 */
export function ProductCard({
  product,
  index,
  linked = false,
  highlighted = false,
}: {
  product: Product;
  index: number;
  linked?: boolean;
  highlighted?: boolean;
}) {
  const { t } = useLang();
  const discounted = product.price !== null && product.oldPrice !== null && product.oldPrice > product.price;
  const href = linked ? productHref(product) : null;
  const name = t(product.name);

  return (
    <Reveal delay={(index % 3) * 120} className="h-full">
      <div
        id={`product-${product.id}`}
        className={`group relative flex h-full flex-col rounded-[2rem] bg-cream-100 border overflow-hidden transition-all duration-500 ${
          highlighted
            ? 'border-gold-400 ring-2 ring-gold-400 ring-offset-4 ring-offset-cream-50 shadow-[0_20px_50px_-25px_rgba(43,40,37,0.3)]'
            : 'border-gold-200/50'
        } ${href ? 'hover:shadow-[0_20px_50px_-25px_rgba(43,40,37,0.3)] hover:-translate-y-1' : ''}`}
      >
        <div className="relative overflow-hidden">
          <ImagePlaceholder
            image={product.image}
            className={`h-64 w-full object-cover transition-transform duration-700 ease-out ${href ? 'group-hover:scale-[1.03]' : ''}`}
          />
          {product.soldOut ? (
            <span className="absolute top-4 left-4 rounded-full bg-charcoal-900/85 px-3.5 py-1.5 text-[11px] tracking-[0.15em] text-cream-50">
              {t(ui.soldOut)}
            </span>
          ) : (
            discounted && (
              <span className="absolute top-4 left-4 rounded-full bg-gold-400/90 px-3.5 py-1.5 text-[11px] tracking-[0.15em] text-cream-50">
                {t(ui.sale)}
              </span>
            )
          )}
          <FavoriteButton productId={product.id} />
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="font-serif text-lg leading-snug text-charcoal-900">
            {href ? (
              // ეს ბმული მთელ ბარათს ფარავს (after:inset-0)
              <a href={href} className="after:absolute after:inset-0 after:content-[''] group-hover:text-gold-500 transition-colors duration-300">
                {name}
              </a>
            ) : (
              name
            )}
          </h3>
          <p className="mt-1 text-xs tracking-wide text-gold-500">
            {product.purity && t(product.purity)}
          </p>

          {/* ფასი ყოველთვის ბარათის ბოლოშია, ამიტომ ბარათები ერთ ხაზზე სწორდება */}
          <div className="mt-auto flex flex-wrap items-baseline gap-x-3 gap-y-2 pt-4">
            {product.price !== null && (
              <span className={`text-xl ${product.soldOut ? 'text-grey-400' : 'text-charcoal-900'}`}>{formatPrice(product.price)}</span>
            )}
            {discounted && (
              <span className="text-sm text-grey-400 line-through">{formatPrice(product.oldPrice!)}</span>
            )}
            {product.price !== null && !product.soldOut && <AddToCartButton productId={product.id} />}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export default function Collection() {
  const { t } = useLang();
  const { products } = useProducts();
  return (
    <section id="collection" className="py-16 lg:py-28 bg-cream-100/60">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <h2 className="text-center font-serif text-3xl lg:text-4xl text-charcoal-900">{t(ui.collectionTitle)}</h2>
          <div className="mx-auto mt-5 h-px w-16 bg-gold-300" />
        </Reveal>

        <div className="mt-10 lg:mt-14 grid auto-rows-fr grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} linked />
          ))}
        </div>
      </div>
    </section>
  );
}
