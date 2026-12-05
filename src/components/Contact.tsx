import { contact } from '@/data/content';
import { ui } from '@/data/ui';
import { useLang } from '@/lib/lang';
import Reveal from './Reveal';

export default function Contact() {
  const { t } = useLang();
  return (
    <section id="contact" className="py-16 lg:py-28 bg-cream-100/60">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 text-center">
        <Reveal>
          <h2 className="font-serif text-3xl lg:text-4xl text-charcoal-900">{t(ui.contactTitle)}</h2>
          <div className="mx-auto mt-5 h-px w-16 bg-gold-300" />
        </Reveal>

        <div className="mt-10 lg:mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {contact.items.map((item, i) => {
            const content = (
              <>
                <span className="block text-xs tracking-[0.3em] uppercase text-gold-500">
                  {t(item.label)}
                </span>
                <span className="mt-3 block text-charcoal-800">{t(item.value)}</span>
              </>
            );
            const cls = 'flex h-full flex-col items-center justify-center rounded-[2rem] bg-cream-50 border border-gold-200/50 px-6 py-8 lg:px-8 lg:py-10 break-words hover:-translate-y-1 hover:shadow-[0_20px_40px_-25px_rgba(43,40,37,0.3)] transition-all duration-500';

            return (
              <Reveal key={item.id} delay={i * 100} className="h-full">
                {item.href ? (
                  <a href={item.href} className={cls}>{content}</a>
                ) : (
                  <div className={cls}>{content}</div>
                )}
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={200}>
          <p className="mt-12 inline-flex items-center gap-3 rounded-full border border-sage-300 px-6 py-2.5 text-sage-500">
            <span className="h-2 w-2 rounded-full bg-sage-500" />
            {t(contact.woltNote)}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
