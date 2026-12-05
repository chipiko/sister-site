/**
 * ყველა ტექსტი და სურათის ბმული ერთ ადგილას.
 *
 * სურათების შესაცვლელად: ჩაანაცვლეთ `placeholder: true` და მიუთითეთ
 * `src: '/images/....jpg'` (ფაილი დაამატეთ `public/images/` საქაღალდეში).
 * მაგალითი:  { src: '/images/hero.jpg', alt: '...', placeholder: false }
 */

export const site = {
  name: 'Leville',
  tagline: 'Jewellery',
  woltUrl: 'https://wolt.com/en/geo/batumi/venue/leville-batumi', // TODO: ჩასვით Wolt-ის ბმული
  woltLabel: 'შეუკვეთე Wolt-ზე',
};

export const navLinks = [
  { label: 'მთავარი', href: '#hero' },
  { label: 'კოლექცია', href: '#collection' },
  { label: 'ჩვენს შესახებ', href: '#about' },
  { label: 'კონტაქტი', href: '#contact' },
];

export const hero = {
  headline: 'ვერცხლისა და ოქროს მაღალი ხარისხის სამკაულები',
  subtitle: 'Leville — ბათუმი, 2020 წლიდან',
  primaryCta: 'კოლექციის ნახვა',
  primaryHref: '#collection',
  // TODO: ჩაანაცვლეთ placeholder სურათით
  image: { src: '/images/hero.png', alt: 'Leville-ის სამკაულები', placeholder: false },
};

export const categories = [
  {
    id: 'womens-necklaces',
    name: 'ქალის ყელსაბამები',
    // TODO: ჩაანაცვლეთ placeholder სურათით
    image: { src: '/images/womens-necklaces.png', alt: 'ქალის ყელსაბამები', placeholder: false },
  },
  {
    id: 'mens-bracelets',
    name: 'მამაკაცის სამაჯურები',
    // TODO: ჩაანაცვლეთ placeholder სურათით
    image: { src: '/images/mens-bracelets.png', alt: 'მამაკაცის სამაჯურები', placeholder: false },
  },
  {
    id: 'rings',
    name: 'ბეჭდები',
    // TODO: ჩაანაცვლეთ placeholder სურათით
    image: { src: '/images/ring.png', alt: 'ბეჭდები', placeholder: false },
  },
];

/** კატეგორიის გვერდის ბმული, მაგ. #/category/rings */
export const categoryHref = (id: string) => `#/category/${id}`;

export type Product = {
  id: string;
  /** რომელი კატეგორიის გვერდზე გამოჩნდეს: 'womens-necklaces' | 'mens-bracelets' | 'rings' */
  category?: string;
  name: string;
  purity?: string;
  price: string;
  oldPrice?: string;
  note?: string; // მაგ. "საჩუქრად/უფასო"
  // TODO: ჩაანაცვლეთ placeholder სურათით
  image: { src: string; alt: string; placeholder: boolean };
};

export const products: Product[] = [
  {
    id: 'heart-necklace',
    category: 'womens-necklaces',
    name: 'ყელსაბამი გულით',
    purity: '925 სინჯი ვერცხლი',
    price: '54 ₾',
    oldPrice: '64 ₾',
    image: { src: '/images/heart-necklace.png', alt: 'ყელსაბამი გულით', placeholder: false },
  },
  {
    id: 'tamar-cross',
    category: 'womens-necklaces',
    name: 'თამარ მეფის ჯვარი მარგალიტის ყელსაბამთან',
    purity: '925 სინჯი, 750 სინჯის ოქროში ამოვლებული',
    price: '259 ₾',
    image: { src: '/images/king-tamar.png', alt: 'თამარ მეფის ჯვარი მარგალიტის ყელსაბამთან', placeholder: false },
  },
  {
    id: 'mens-silver-bracelet',
    category: 'mens-bracelets',
    name: 'მამაკაცის ვერცხლის სამაჯური',
    price: '', // TODO: ფასი და სინჯი
    image: { src: '/images/mens-bracelets.png', alt: 'მამაკაცის ვერცხლის სამაჯური', placeholder: false },
  },
  {
    id: 'yellow-stone-ring',
    category: 'rings',
    name: 'ბეჭედი ყვითელი ქვით',
    price: '', // TODO: ფასი და სინჯი
    image: { src: '/images/ring.png', alt: 'ბეჭედი ყვითელი ქვით', placeholder: false },
  },
  {
    id: 'tennis-bracelet',
    name: 'ტენისის სამაჯური',
    price: '234 ₾',
    image: { src: '', alt: 'ტენისის სამაჯური', placeholder: true },
  },
];

export const about = {
  paragraph:
    'სამკაული საუკეთესო საჩუქარია, რადგან მას წლების მანძილზე ატარებენ. Leville-ში ვირჩევთ ისეთ ნივთებს, რომლებიც საყვარელ ადამიანს გაახარებს, და სურვილისამებრ ლამაზ სასაჩუქრე შეფუთვასაც გიმზადებთ.',
  since: '2020-იდან',
  values: ['მაღალი ხარისხი', 'სასაჩუქრე შეფუთვა', 'მიწოდება ბათუმში Wolt-ით'],
};

export const contact = {
  woltNote: 'ხელმისაწვდომია Wolt-ზე',
  items: [
    { id: 'instagram', label: 'Instagram', value: '@levillejewellery', href: 'https://www.instagram.com/levillejewellery/' }, // TODO: ბმული
    { id: 'facebook', label: 'Facebook', value: '@levillejewellery', href: 'https://www.facebook.com/levillejewellery/' }, // TODO: ბმული
    { id: 'phone', label: 'ტელეფონი', value: '+995 514 87 23 23', href: 'tel:+995514872323' },
    { id: 'address', label: 'მისამართი', value: 'ბათუმი, ზუბალაშვილის ქუჩა', href: '' },
  ],
};

export const footer = {
  text: '© 2020–2026 Leville Jewellery · ბათუმი',
};
