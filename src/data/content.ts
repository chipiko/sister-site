/**
 * ყველა ტექსტი და სურათის ბმული ერთ ადგილას — ორ ენაზე.
 * ყოველი ტექსტი ასე იწერება:  { ka: 'ქართული', en: 'English' }
 *
 * სურათების შესაცვლელად: მიუთითეთ `src: '/images/....jpg'` და `placeholder: false`
 * (ფაილი დაამატეთ `public/images/` საქაღალდეში).
 */
import type { Localized } from '@/lib/lang';

export type Image = { src: string; alt: Localized; placeholder: boolean };

export const site = {
  name: 'Leville',
  tagline: 'Jewellery',
  woltUrl: 'https://wolt.com/en/geo/batumi/venue/leville-batumi',
  woltLabel: { ka: 'შეუკვეთე Wolt-ზე', en: 'Order on Wolt' },
};

export const navLinks: { label: Localized; href: string }[] = [
  { label: { ka: 'მთავარი', en: 'Home' }, href: '#hero' },
  { label: { ka: 'კოლექცია', en: 'Collection' }, href: '#collection' },
  { label: { ka: 'ჩვენს შესახებ', en: 'About us' }, href: '#about' },
  { label: { ka: 'კონტაქტი', en: 'Contact' }, href: '#contact' },
];

export const hero = {
  headline: {
    ka: 'ვერცხლისა და ოქროს მაღალი ხარისხის სამკაულები',
    en: 'High-quality silver and gold jewellery',
  },
  subtitle: { ka: 'Leville — ბათუმი, 2020 წლიდან', en: 'Leville — Batumi, since 2020' },
  text: {
    ka: 'ხელნაკეთი ვერცხლისა და ოქროს ნივთები, შექმნილი სიყვარულით ბათუმში — თქვენთვის ან ძვირფასი საჩუქრისთვის.',
    en: 'Handcrafted silver and gold pieces, made with love in Batumi — for you or as a precious gift.',
  },
  primaryCta: { ka: 'კოლექციის ნახვა', en: 'View collection' },
  primaryHref: '#collection',
  image: {
    src: '/images/hero.png',
    alt: { ka: 'Leville-ის სამკაულები', en: 'Leville jewellery' },
    placeholder: false,
  } as Image,
};

export const categories: { id: string; name: Localized; image: Image }[] = [
  {
    id: 'womens-necklaces',
    name: { ka: 'ქალის ყელსაბამები', en: "Women's necklaces" },
    image: { src: '/images/womens-necklaces.png', alt: { ka: 'ქალის ყელსაბამები', en: "Women's necklaces" }, placeholder: false },
  },
  {
    id: 'mens-bracelets',
    name: { ka: 'მამაკაცის სამაჯურები', en: "Men's bracelets" },
    image: { src: '/images/mens-bracelets.png', alt: { ka: 'მამაკაცის სამაჯურები', en: "Men's bracelets" }, placeholder: false },
  },
  {
    id: 'rings',
    name: { ka: 'ბეჭდები', en: 'Rings' },
    image: { src: '/images/ring.png', alt: { ka: 'ბეჭდები', en: 'Rings' }, placeholder: false },
  },
];

/** კატეგორიის გვერდის ბმული, მაგ. #/category/rings */
export const categoryHref = (id: string) => `#/category/${id}`;

export type Product = {
  id: string;
  /** რომელი კატეგორიის გვერდზე გამოჩნდეს: 'womens-necklaces' | 'mens-bracelets' | 'rings' */
  category?: string;
  name: Localized;
  purity?: Localized;
  price: string;
  oldPrice?: string;
  note?: Localized; // მაგ. "საჩუქრად/უფასო"
  image: Image;
};

export const products: Product[] = [
  {
    id: 'heart-necklace',
    category: 'womens-necklaces',
    name: { ka: 'ყელსაბამი გულით', en: 'Heart necklace' },
    purity: { ka: '925 სინჯი ვერცხლი', en: '925 sterling silver' },
    price: '54 ₾',
    oldPrice: '64 ₾',
    image: { src: '/images/heart-necklace.png', alt: { ka: 'ყელსაბამი გულით', en: 'Heart necklace' }, placeholder: false },
  },
  {
    id: 'tamar-cross',
    category: 'womens-necklaces',
    name: { ka: 'თამარ მეფის ჯვარი მარგალიტის ყელსაბამთან', en: 'Queen Tamar cross on a pearl necklace' },
    purity: { ka: '925 სინჯი, 750 სინჯის ოქროში ამოვლებული', en: '925 silver, plated with 750 gold' },
    price: '259 ₾',
    image: {
      src: '/images/king-tamar.png',
      alt: { ka: 'თამარ მეფის ჯვარი მარგალიტის ყელსაბამთან', en: 'Queen Tamar cross on a pearl necklace' },
      placeholder: false,
    },
  },
  {
    id: 'mens-silver-bracelet',
    category: 'mens-bracelets',
    name: { ka: 'მამაკაცის ვერცხლის სამაჯური', en: "Men's silver bracelet" },
    price: '', // TODO: ფასი და სინჯი
    image: { src: '/images/mens-bracelets.png', alt: { ka: 'მამაკაცის ვერცხლის სამაჯური', en: "Men's silver bracelet" }, placeholder: false },
  },
  {
    id: 'yellow-stone-ring',
    category: 'rings',
    name: { ka: 'ბეჭედი ყვითელი ქვით', en: 'Ring with a yellow stone' },
    price: '', // TODO: ფასი და სინჯი
    image: { src: '/images/ring.png', alt: { ka: 'ბეჭედი ყვითელი ქვით', en: 'Ring with a yellow stone' }, placeholder: false },
  },
  {
    id: 'tennis-bracelet',
    name: { ka: 'ტენისის სამაჯური', en: 'Tennis bracelet' },
    price: '234 ₾',
    image: { src: '', alt: { ka: 'ტენისის სამაჯური', en: 'Tennis bracelet' }, placeholder: true },
  },
];

export const about = {
  paragraph: {
    ka: 'სამკაული საუკეთესო საჩუქარია, რადგან მას წლების მანძილზე ატარებენ. Leville-ში ვირჩევთ ისეთ ნივთებს, რომლებიც საყვარელ ადამიანს გაახარებს, და სურვილისამებრ ლამაზ სასაჩუქრე შეფუთვასაც გიმზადებთ.',
    en: 'Jewellery is the best gift, because it is worn for years. At Leville we choose pieces that will delight your loved ones, and on request we prepare beautiful gift wrapping too.',
  },
  since: { ka: '2020-იდან', en: 'Since 2020' },
  values: [
    { ka: 'მაღალი ხარისხი', en: 'High quality' },
    { ka: 'სასაჩუქრე შეფუთვა', en: 'Gift wrapping' },
    { ka: 'მიწოდება ბათუმში Wolt-ით', en: 'Delivery in Batumi via Wolt' },
  ],
};

export const contact = {
  woltNote: { ka: 'ხელმისაწვდომია Wolt-ზე', en: 'Available on Wolt' },
  items: [
    { id: 'instagram', label: { ka: 'Instagram', en: 'Instagram' }, value: { ka: '@levillejewellery', en: '@levillejewellery' }, href: 'https://www.instagram.com/levillejewellery/' },
    { id: 'facebook', label: { ka: 'Facebook', en: 'Facebook' }, value: { ka: '@levillejewellery', en: '@levillejewellery' }, href: 'https://www.facebook.com/levillejewellery/' },
    { id: 'phone', label: { ka: 'ტელეფონი', en: 'Phone' }, value: { ka: '+995 514 87 23 23', en: '+995 514 87 23 23' }, href: 'tel:+995514872323' },
    { id: 'address', label: { ka: 'მისამართი', en: 'Address' }, value: { ka: 'ბათუმი, ზუბალაშვილის ქუჩა', en: 'Zubalashvili St, Batumi' }, href: '' },
  ] as { id: string; label: Localized; value: Localized; href: string }[],
};

export const footer = {
  text: { ka: '© 2020–2026 Leville Jewellery · ბათუმი', en: '© 2020–2026 Leville Jewellery · Batumi' },
};
