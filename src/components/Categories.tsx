import { categories, categoryHref } from '@/data/content';
import { useLang } from '@/lib/lang';
import ImagePlaceholder from './ImagePlaceholder';
import Reveal from './Reveal';

export default function Categories() {
  const { t } = useLang();
  return (
    <section className="pb-16 lg:pb-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {categories.map((cat, i) => (
            <Reveal key={cat.id} delay={i * 120}>
              <a href={categoryHref(cat.id)} className="group block">
                <div className="overflow-hidden rounded-[2.5rem]">
                  <ImagePlaceholder
                    image={cat.image}
                    className="h-64 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <h3 className="mt-5 text-center font-serif text-xl text-charcoal-900 group-hover:text-gold-500 transition-colors duration-300">
                  {t(cat.name)}
                </h3>
                <div className="mx-auto mt-3 h-px w-10 bg-gold-300 group-hover:w-20 transition-all duration-500" />
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
