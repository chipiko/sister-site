import { useEffect, useState } from 'react';
import { Heart, LogOut, Menu, User, X } from 'lucide-react';
import { navLinks, site } from '@/data/content';
import { useAuth } from '@/lib/auth';

function AccountControls() {
  const { user, ready, openAuth, signOut, favorites } = useAuth();
  if (!ready) return <div className="w-6 lg:w-24" />;

  if (!user) {
    return (
      <button
        type="button"
        onClick={openAuth}
        aria-label="შესვლა"
        className="flex items-center gap-2 p-1 text-sm text-charcoal-800/80 hover:text-gold-500 transition-colors duration-300"
      >
        <User size={20} />
        <span className="hidden sm:inline">შესვლა</span>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-4 lg:gap-5">
      <a
        href="#/favorites"
        title="ჩემი რჩეულები"
        aria-label="ჩემი რჩეულები"
        className="relative flex items-center gap-2 p-1 text-sm text-charcoal-800/80 hover:text-gold-500 transition-colors duration-300"
      >
        <Heart size={20} />
        <span className="hidden sm:inline">რჩეულები</span>
        {favorites.size > 0 && (
          <span className="absolute -right-2 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-400 px-1.5 text-[11px] text-cream-50 sm:static">
            {favorites.size}
          </span>
        )}
      </a>
      <button
        type="button"
        onClick={signOut}
        title={`გასვლა (${user.email})`}
        aria-label="გასვლა"
        className="p-1 text-charcoal-800/60 hover:text-gold-500 transition-colors duration-300"
      >
        <LogOut size={20} />
      </button>
    </div>
  );
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  // გვერდის შეცვლისას მობილური მენიუ დაიხუროს
  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white backdrop-blur border-b border-gold-200/60">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 lg:h-20 flex items-center justify-between gap-4">
        <a href="#hero" className="leading-none" onClick={() => setMenuOpen(false)}>
          <span className="font-serif text-xl lg:text-2xl tracking-[0.18em] text-charcoal-900">Leville</span>
          <span className="block mt-1 text-[10px] lg:text-[11px] tracking-[0.5em] uppercase text-gold-500">
            Jewellery
          </span>
        </a>

        {/* კომპიუტერის მენიუ */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-charcoal-800/80 hover:text-gold-500 transition-colors duration-300"
            >
              {link.label}
            </a>
          ))}
          <a
            href={site.woltUrl}
            className="rounded-full border border-gold-400 px-6 py-2.5 text-sm text-charcoal-800 hover:bg-gold-400 hover:text-cream-50 transition-colors duration-300"
          >
            {site.woltLabel}
          </a>
          <AccountControls />
        </nav>

        {/* ტელეფონის მენიუ */}
        <div className="flex items-center gap-4 lg:hidden">
          <AccountControls />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
            aria-expanded={menuOpen}
            className="p-1 text-charcoal-900"
          >
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="lg:hidden border-t border-gold-200/60 bg-white px-5 pb-6 pt-2 shadow-lg">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block border-b border-gold-200/40 py-4 text-base text-charcoal-800"
            >
              {link.label}
            </a>
          ))}
          <a
            href={site.woltUrl}
            className="mt-5 block rounded-full border border-gold-400 py-3 text-center text-sm text-charcoal-800"
          >
            {site.woltLabel}
          </a>
        </nav>
      )}
    </header>
  );
}
