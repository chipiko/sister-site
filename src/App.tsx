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
import AuthModal from '@/components/AuthModal';
import { AuthProvider } from '@/lib/auth';
import { LangProvider } from '@/lib/lang';
import { ProductsProvider } from '@/lib/products';

const FAVORITES_HASH = '#/favorites';
const ADMIN_HASH = '#/admin';

const CATEGORY_PREFIX = '#/category/';

/** მისამართიდან (#/category/rings) ვიგებთ, რომელი კატეგორიის გვერდი გავხსნათ. */
function categoryFromHash(hash: string) {
  return hash.startsWith(CATEGORY_PREFIX) ? decodeURIComponent(hash.slice(CATEGORY_PREFIX.length)) : null;
}

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const categoryId = categoryFromHash(hash);
  const isFavorites = hash === FAVORITES_HASH;
  const isAdmin = hash === ADMIN_HASH;

  // გვერდის შეცვლისას: ცალკე გვერდზე — ზემოთ ავიდეს, მთავარზე — სასურველ სექციამდე ჩავიდეს.
  useEffect(() => {
    if (categoryId || isFavorites || isAdmin) {
      window.scrollTo({ top: 0 });
      return;
    }
    const target = /^#[\w-]+$/.test(hash) ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
  }, [hash, categoryId, isFavorites, isAdmin]);

  return (
    <LangProvider>
    <AuthProvider>
    <ProductsProvider>
    <div className="min-h-screen">
      <Header />
      {isAdmin ? (
        <AdminPage />
      ) : isFavorites ? (
        <FavoritesPage />
      ) : categoryId ? (
        <CategoryPage categoryId={categoryId} />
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
    </ProductsProvider>
    </AuthProvider>
    </LangProvider>
  );
}
