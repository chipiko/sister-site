import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Categories from '@/components/Categories';
import Collection from '@/components/Collection';
import About from '@/components/About';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import CategoryPage from '@/components/CategoryPage';
import FavoritesPage from '@/components/FavoritesPage';
import AdminPage from '@/components/AdminPage';
import CartPage from '@/components/CartPage';
import AuthModal from '@/components/AuthModal';
import { AuthProvider } from '@/lib/auth';
import { LangProvider } from '@/lib/lang';
import { ProductsProvider } from '@/lib/products';
import { CartProvider } from '@/lib/cart';

const FAVORITES_HASH = '#/favorites';
const ADMIN_HASH = '#/admin';
const CART_HASH = '#/cart';

const CATEGORY_PREFIX = '#/category/';

const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** მისამართიდან (#/category/rings ან #/category/rings/<ნივთი>) ვიგებთ, რომელი კატეგორია და ნივთი გავხსნათ. */
function categoryFromHash(hash: string) {
  if (!hash.startsWith(CATEGORY_PREFIX)) return { categoryId: null, itemId: null };
  const [categoryId, itemId] = hash.slice(CATEGORY_PREFIX.length).split('/').map(safeDecode);
  return { categoryId: categoryId || null, itemId: itemId || null };
}

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const { categoryId, itemId } = categoryFromHash(hash);
  const isFavorites = hash === FAVORITES_HASH;
  const isAdmin = hash === ADMIN_HASH;
  const isCart = hash === CART_HASH;

  // გვერდის შეცვლისას: ცალკე გვერდზე — ზემოთ ავიდეს, მთავარზე — სასურველ სექციამდე ჩავიდეს.
  useEffect(() => {
    if (categoryId || isFavorites || isAdmin || isCart) {
      // კონკრეტულ ნივთამდე CategoryPage თვითონ ჩადის
      if (!itemId) window.scrollTo({ top: 0 });
      return;
    }
    const target = /^#[\w-]+$/.test(hash) ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
  }, [hash, categoryId, itemId, isFavorites, isAdmin, isCart]);

  return (
    <LangProvider>
    <AuthProvider>
    <ProductsProvider>
    <CartProvider>
    <div className="min-h-screen">
      <Header />
      {isCart ? (
        <CartPage />
      ) : isAdmin ? (
        <AdminPage />
      ) : isFavorites ? (
        <FavoritesPage />
      ) : categoryId ? (
        <CategoryPage categoryId={categoryId} itemId={itemId} />
      ) : (
        <main>
          <Hero />
          <Categories />
          <Collection />
          <About />
          <Contact />
        </main>
      )}
      <Footer />
      <AuthModal />
    </div>
    </CartProvider>
    </ProductsProvider>
    </AuthProvider>
    </LangProvider>
  );
}
