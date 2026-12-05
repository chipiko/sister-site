import { hero, site } from '@/data/content';
import ImagePlaceholder from './ImagePlaceholder';

export default function Hero() {
  return (
    <section id="hero" className="pt-28 pb-16 lg:pt-40 lg:pb-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 items-center">
        <div>
          <p className="text-xs tracking-[0.4em] uppercase text-gold-500 mb-6">{hero.subtitle}</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.25] text-charcoal-900">
            {hero.headline}
          </h1>
          <p className="mt-6 text-base sm:text-lg text-charcoal-800/70 leading-relaxed max-w-md">
            ხელნაკეთი ვერცხლისა და ოქროს ნივთები, შექმნილი სიყვარულით ბათუმში — თქვენთვის ან
            ძვირფასი საჩუქრისთვის.
          </p>
          <div className="mt-8 lg:mt-10 flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href={hero.primaryHref}
              className="rounded-full bg-charcoal-900 px-8 py-3.5 text-sm text-cream-50 hover:bg-charcoal-800 transition-colors duration-300"
            >
              {hero.primaryCta}
            </a>
            <a
              href={site.woltUrl}
              className="rounded-full border border-gold-400 px-8 py-3.5 text-sm text-charcoal-800 hover:bg-gold-400 hover:text-cream-50 transition-colors duration-300"
            >
              {site.woltLabel}
            </a>
          </div>
        </div>

        <div>
          <ImagePlaceholder
            image={hero.image}
            label="მთავარი სურათი"
            className="w-full h-[320px] sm:h-[420px] lg:h-[480px] object-cover rounded-[2.5rem] lg:rounded-[3rem] hero-shadow"
          />
        </div>
      </div>
    </section>
  );
}
