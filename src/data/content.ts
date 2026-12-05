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

/** ნივთის ბმული — მისი კატეგორიის გვერდი, სადაც ეს ნივთი მოინიშნება: #/category/rings/yellow-stone-ring */
export const productHref = (p: { id: string; category: string | null }) =>
  p.category ? `${categoryHref(p.category)}/${encodeURIComponent(p.id)}` : null;

export type Product = {
  id: string;
  /** რომელი კატეგორიის გვერდზე გამოჩნდეს: 'womens-necklaces' | 'mens-bracelets' | 'rings' */
  category: string | null;
  name: Localized;
  purity: Localized | null;
  /** ფასი ლარებში; null — ფასი არ ჩანს */
  price: number | null;
  /** ფასი ფასდაკლებამდე */
  oldPrice: number | null;
  image: Image;
  soldOut: boolean;
  published: boolean;
};

/** ფასის ჩვენება: 54 → "54 ₾" */
export const formatPrice = (price: number) => `${Number(price.toFixed(2))} ₾`;

/**
 * ნივთები ახლა Supabase-ში ინახება და ადმინის გვერდიდან (#/admin) იმართება.
 * ეს სია მხოლოდ სათადარიგოა — თუ ბაზასთან კავშირი ვერ მოხერხდა.
 */
const item = (p: Omit<Product, 'image' | 'soldOut' | 'published'> & { src: string }): Product => ({
  ...p,
  image: { src: p.src, alt: p.name, placeholder: !p.src },
  soldOut: false,
  published: true,
});

export const fallbackProducts: Product[] = [
  item({
    id: 'heart-necklace',
    category: 'womens-necklaces',
    name: { ka: 'ყელსაბამი გულით', en: 'Heart necklace' },
    purity: { ka: '925 სინჯი ვერცხლი', en: '925 sterling silver' },
    price: 54,
    oldPrice: 64,
    src: '/images/heart-necklace.png',
  }),
  item({
    id: 'tamar-cross',
    category: 'womens-necklaces',
    name: { ka: 'თამარ მეფის ჯვარი მარგალიტის ყელსაბამთან', en: 'Queen Tamar cross on a pearl necklace' },
    purity: { ka: '925 სინჯი, 750 სინჯის ოქროში ამოვლებული', en: '925 silver, plated with 750 gold' },
    price: 259,
    oldPrice: null,
    src: '/images/king-tamar.png',
  }),
  item({
    id: 'mens-silver-bracelet',
    category: 'mens-bracelets',
    name: { ka: 'მამაკაცის ვერცხლის სამაჯური', en: "Men's silver bracelet" },
    purity: null,
    price: null,
    oldPrice: null,
    src: '/images/mens-bracelets.png',
  }),
  item({
    id: 'yellow-stone-ring',
    category: 'rings',
    name: { ka: 'ბეჭედი ყვითელი ქვით', en: 'Ring with a yellow stone' },
    purity: null,
    price: null,
    oldPrice: null,
    src: '/images/ring.png',
  }),
  item({
    id: 'tennis-bracelet',
    category: null,
    name: { ka: 'ტენისის სამაჯური', en: 'Tennis bracelet' },
    purity: null,
    price: 234,
    oldPrice: null,
    src: '',
  }),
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

/** შეკვეთის გვერდის ტექსტები — მიწოდებისა და გადარიცხვის პირობები. */
export const checkout = {
  pickupNote: { ka: 'ბათუმი, ზუბალაშვილის ქუჩა', en: 'Zubalashvili St, Batumi' },
  courierNote: {
    ka: 'ბათუმში. მიწოდების ფასს ზარისას დაგიზუსტებთ.',
    en: 'Within Batumi. We will confirm the delivery fee by phone.',
  },
  transferNote: {
    ka: 'დადასტურებისას გამოგიგზავნით ანგარიშის ნომერს.',
    en: 'We will send you the account details when confirming.',
  },
};
