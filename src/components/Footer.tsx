import { footer, site } from '@/data/content';

export default function Footer() {
  return (
    <footer className="py-10">
      <div className="mx-auto max-w-6xl px-8 flex items-center justify-between">
        <span className="font-serif text-xl tracking-[0.15em] text-charcoal-900">
          {site.name}
          <span className="block text-[10px] tracking-[0.5em] uppercase text-gold-500 mt-1">
            {site.tagline}
          </span>
        </span>
        <p className="text-sm text-grey-400">{footer.text}</p>
      </div>
    </footer>
  );
}
