import { about } from '@/data/content';
import { ui } from '@/data/ui';
import { useLang } from '@/lib/lang';
import Reveal from './Reveal';

export default function About() {
  const { t } = useLang();
  return (
    <section id="about" className="py-16 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 grid gap-14 lg:grid-cols-[1fr_1.2fr] lg:gap-20 items-center">
        <Reveal>
          <div className="relative">
            <div className="rounded-[3rem] bg-sage-100 h-[240px] lg:h-[380px]" />
            <div className="absolute -bottom-6 right-4 lg:-right-6 rounded-[2rem] bg-cream-100 border border-gold-200 px-8 py-6 text-center shadow-sm">
              <span className="font-serif text-3xl text-gold-500">{t(about.since)}</span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <h2 className="font-serif text-3xl lg:text-4xl text-charcoal-900">{t(ui.aboutTitle)}</h2>
          <div className="mt-5 h-px w-16 bg-gold-300" />
          <p className="mt-8 text-base sm:text-lg leading-[1.8] text-charcoal-800/80">{t(about.paragraph)}</p>

          <ul className="mt-10 space-y-4">
            {about.values.map((value) => (
              <li key={value.en} className="flex items-center gap-4">
                <span className="h-2 w-2 rounded-full bg-gold-400" />
                <span className="text-charcoal-800">{t(value)}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
