import { footer, site } from '@/data/content';
import { useLang } from '@/lib/lang';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="py-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <span className="font-serif text-xl tracking-[0.15em] text-charcoal-900">
          {site.name}
          <span className="block text-[10px] tracking-[0.5em] uppercase text-gold-500 mt-1">{site.tagline}</span>
        </span>
        <p className="text-sm text-grey-400">{t(footer.text)}</p>
      </div>
    </footer>
  );
}
