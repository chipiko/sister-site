import type { Image } from '@/data/content';
import { useLang } from '@/lib/lang';

/** სურათი, ან რბილი ნეიტრალური placeholder ბლოკი, თუ სურათი ჯერ არ არის. */
export default function ImagePlaceholder({
  image,
  className = '',
  label,
}: {
  image: Image;
  className?: string;
  label?: string;
}) {
  const { t } = useLang();
  const alt = t(image.alt);

  if (!image.placeholder && image.src) {
    // '/images/x.png' → საიტის საბაზისო მისამართის მიხედვით
    const src = image.src.startsWith('/') ? import.meta.env.BASE_URL + image.src.slice(1) : image.src;
    return <img src={src} alt={alt} className={className} />;
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={`flex items-center justify-center bg-gradient-to-br from-cream-200 via-grey-200 to-sage-100 ${className}`}
    >
      <span className="text-xs tracking-[0.25em] uppercase text-grey-400 select-none">{label ?? alt}</span>
    </div>
  );
}
