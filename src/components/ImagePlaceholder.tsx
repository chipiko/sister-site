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
    // '/images/x.png' → საიტის საბაზისო მისამართის მიხედვით (მაგ. /sister-site/images/x.png)
    const src = image.src.startsWith('/') ? import.meta.env.BASE_URL + image.src.slice(1) : image.src;
    return <img src={src} alt={image.alt} className={className} />;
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
