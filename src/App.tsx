import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Categories from '@/components/Categories';
import Collection from '@/components/Collection';
import About from '@/components/About';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import CategoryPage from '@/components/CategoryPage';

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

  // გვერდის შეცვლისას: კატეგორიაზე — ზემოთ ავიდეს, მთავარზე — სასურველ სექციამდე ჩავიდეს.
  useEffect(() => {
    if (categoryId) {
      window.scrollTo({ top: 0 });
      return;
    }
    const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
  }, [hash, categoryId]);

  return (
    <div className="min-h-screen">
      <Header />
      {categoryId ? (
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
    </div>
  );
}
