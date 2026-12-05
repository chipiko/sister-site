import { Heart, LogOut, User } from 'lucide-react';
import { navLinks, site } from '@/data/content';
import { useAuth } from '@/lib/auth';

function AccountControls() {
  const { user, ready, openAuth, signOut, favorites } = useAuth();
  if (!ready) return <div className="w-24" />;

  if (!user) {
    return (
      <button
        type="button"
        onClick={openAuth}
        className="flex items-center gap-2 text-sm text-charcoal-800/80 hover:text-gold-500 transition-colors duration-300"
      >
        <User size={18} />
        შესვლა
      </button>
    );
  }

  return (
    <div className="flex items-center gap-5">
      <a
        href="#/favorites"
        title="ჩემი რჩეულები"
        className="relative flex items-center gap-2 text-sm text-charcoal-800/80 hover:text-gold-500 transition-colors duration-300"
      >
        <Heart size={18} />
        რჩეულები
        {favorites.size > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-400 px-1.5 text-[11px] text-cream-50">
            {favorites.size}
          </span>
        )}
      </a>
      <button
        type="button"
        onClick={signOut}
        title={`გასვლა (${user.email})`}
        aria-label="გასვლა"
        className="text-charcoal-800/60 hover:text-gold-500 transition-colors duration-300"
      >
        <LogOut size={18} />
      </button>
    </div>
  );
}

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white backdrop-blur border-b border-gold-200/60">
      <div className="mx-auto max-w-6xl px-8 h-20 flex items-center justify-between">
        <a href="#hero" className="leading-none">
          <span className="font-serif text-2xl tracking-[0.18em] text-charcoal-900">Leville</span>
          <span className="block mt-1 text-[11px] tracking-[0.5em] uppercase text-gold-500">
            Jewellery
          </span>
        </a>

        <nav className="flex items-center gap-8">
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
      </div>
    </header>
  );
}
