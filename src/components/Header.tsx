import { navLinks, site } from '@/data/content';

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

        <nav className="flex items-center gap-10">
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
        </nav>
      </div>
    </header>
  );
}
