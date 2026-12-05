import type { Product } from '@/data/content';

/** რბილი, ნეიტრალური placeholder ბლოკი სურათის ნაცვლად. */
export default function ImagePlaceholder({
  image,
  className = '',
  label,
}: {
  image: { src: string; alt: string; placeholder: boolean };
  className?: string;
  label?: string;
}) {
  if (!image.placeholder && image.src) {
    return <img src={image.src} alt={image.alt} className={className} />;
  }
  return (
    <div
      role="img"
      aria-label={image.alt}
      className={`flex items-center justify-center bg-gradient-to-br from-cream-200 via-grey-200 to-sage-100 ${className}`}
    >
      <span className="text-xs tracking-[0.25em] uppercase text-grey-400 select-none">
        {label ?? image.alt}
      </span>
    </div>
  );
}
