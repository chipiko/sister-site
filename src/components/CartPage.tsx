import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { CheckCircle2, Minus, Plus, Trash2 } from 'lucide-react';
import { checkout, formatPrice, productHref, site, type Product } from '@/data/content';
import { ui } from '@/data/ui';
import { useAuth } from '@/lib/auth';
import { MAX_QTY, useCart } from '@/lib/cart';
import { useLang, type Localized } from '@/lib/lang';
import { useProducts } from '@/lib/products';
import { supabase } from '@/lib/supabase';
import ImagePlaceholder from './ImagePlaceholder';

const inputCls =
  'mt-1.5 w-full rounded-2xl border border-gold-200 bg-white px-4 py-3 text-charcoal-900 outline-none focus:border-gold-400 transition-colors';

/** სახელი/ტელეფონი/მისამართი დავიმახსოვროთ შემდეგი შეკვეთისთვის. */
const DETAILS_KEY = 'leville-checkout';
type Details = { name: string; phone: string; address: string };
function loadDetails(): Details {
  try {
    return { name: '', phone: '', address: '', ...JSON.parse(localStorage.getItem(DETAILS_KEY) ?? '{}') };
  } catch {
    return { name: '', phone: '', address: '' };
  }
}

/** იყიდება თუ არა ნივთი (არსებობს, აქვს ფასი, არ არის გაყიდული) */
const sellable = (p: Product | undefined): p is Product => Boolean(p && p.price !== null && !p.soldOut);

function Choice({
  name,
  checked,
  onChange,
  title,
  note,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  note?: string;
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 transition-colors ${
        checked ? 'border-gold-400 bg-cream-100' : 'border-gold-200 bg-white hover:border-gold-300'
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="mt-1 h-4 w-4 accent-gold-500" />
      <span>
        <span className="block text-charcoal-900">{title}</span>
        {note && <span className="mt-0.5 block text-xs text-grey-400">{note}</span>}
      </span>
    </label>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { t } = useLang();
  return (
    <main className="pt-16 lg:pt-20">
      <section className="py-10 lg:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <a href="#collection" className="text-sm text-gold-500 hover:text-charcoal-900 transition-colors duration-300">
            {t(ui.backHome)}
          </a>
          {children}
        </div>
      </section>
    </main>
  );
}

export default function CartPage() {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const { products, loading } = useProducts();
  const { lines, setQty, remove, clear } = useCart();

  const [saved] = useState(loadDetails);
  const [name, setName] = useState(saved.name);
  const [phone, setPhone] = useState(saved.phone);
  const [email, setEmail] = useState('');
  const [delivery, setDelivery] = useState<'pickup' | 'courier'>('pickup');
  const [address, setAddress] = useState(saved.address);
  const [payment, setPayment] = useState<'cash' | 'transfer'>('cash');
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<Localized | null>(null);
  const [removedNotice, setRemovedNotice] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);

  useEffect(() => {
    if (user?.email) setEmail((e) => e || user.email!);
  }, [user]);

  // კალათის ხაზები → ნივთები. გაყიდული/წაშლილი ნივთები კალათიდან ამოვიღოთ.
  const items = lines
    .map((l) => ({ line: l, product: products.find((p) => p.id === l.id) }))
    .filter((x): x is { line: typeof x.line; product: Product } => sellable(x.product));

  useEffect(() => {
    if (loading) return;
    const gone = lines.filter((l) => !sellable(products.find((p) => p.id === l.id)));
    if (gone.length > 0) {
      gone.forEach((l) => remove(l.id));
      setRemovedNotice(true);
    }
  }, [loading, lines, products, remove]);

  const total = items.reduce((sum, { line, product }) => sum + product.price! * line.qty, 0);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError(ui.errName);
    if (!/^\+?[0-9 ()-]{6,20}$/.test(phone.trim())) return setError(ui.errPhone);
    if (delivery === 'courier' && !address.trim()) return setError(ui.errAddress);

    setSending(true);
    const { data, error: rpcError } = await supabase.rpc('place_order', {
      p_customer_name: name.trim(),
      p_phone: phone.trim(),
      p_email: email.trim(),
      p_delivery: delivery,
      p_address: address.trim(),
      p_payment: payment,
      p_comment: comment.trim(),
      p_items: items.map(({ line }) => ({ id: line.id, qty: line.qty })),
      p_lang: lang,
    });
    setSending(false);

    if (rpcError) {
      console.error('შეკვეთა ვერ გაიგზავნა', rpcError);
      const m = rpcError.message;
      setError(m.includes('unavailable') ? ui.errUnavailable : m.includes('invalid_phone') ? ui.errPhone : ui.errGeneric);
      return;
    }
    localStorage.setItem(DETAILS_KEY, JSON.stringify({ name: name.trim(), phone: phone.trim(), address: address.trim() }));
    setOrderId(data as number);
    clear();
    window.scrollTo({ top: 0 });
  }

  if (orderId !== null) {
    return (
      <Shell>
        <div className="mx-auto mt-10 max-w-xl rounded-[2rem] border border-gold-200/50 bg-cream-100 px-8 py-14 text-center">
          <CheckCircle2 size={48} className="mx-auto text-sage-500" />
          <h1 className="mt-6 font-serif text-3xl text-charcoal-900">{t(ui.orderSuccessTitle)}</h1>
          <p className="mt-4 text-charcoal-800/70">
            {t(ui.orderNumber)}: <span className="font-semibold text-charcoal-900">#{orderId}</span>
          </p>
          <p className="mt-4 text-charcoal-800/70">{t(ui.orderSuccessText)}</p>
          <a href="#collection" className="mt-8 inline-block rounded-full bg-charcoal-900 px-8 py-3 text-cream-50 hover:bg-gold-500 transition-colors duration-300">
            {t(ui.cartBrowse)}
          </a>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="mt-8 font-serif text-3xl lg:text-4xl text-charcoal-900">{t(ui.cart)}</h1>
      <div className="mt-5 h-px w-16 bg-gold-300" />

      {removedNotice && (
        <p className="mt-6 rounded-2xl bg-cream-100 px-5 py-3 text-sm text-charcoal-800">{t(ui.cartUnavailable)}</p>
      )}

      {loading ? null : items.length === 0 ? (
        <div className="mt-10 rounded-[2rem] border border-gold-200/50 bg-cream-100 px-8 py-14 text-center">
          <p className="text-charcoal-800/70">{t(ui.cartEmpty)}</p>
          <a href="#collection" className="mt-6 inline-block rounded-full bg-charcoal-900 px-8 py-3 text-cream-50 hover:bg-gold-500 transition-colors duration-300">
            {t(ui.cartBrowse)}
          </a>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[1fr_400px] lg:items-start">
          {/* ნივთები */}
          <div>
            <ul className="space-y-4">
              {items.map(({ line, product }) => (
                <li key={product.id} className="flex gap-4 rounded-3xl border border-gold-200/60 bg-cream-100 p-4">
                  <a href={productHref(product) ?? '#collection'} className="shrink-0">
                    <ImagePlaceholder image={product.image} label=" " className="h-24 w-24 rounded-2xl object-cover sm:h-28 sm:w-28" />
                  </a>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-serif text-lg leading-snug text-charcoal-900">{t(product.name)}</p>
                        {product.purity && <p className="mt-0.5 text-xs text-gold-500">{t(product.purity)}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(product.id)}
                        aria-label={t(ui.removeItem)}
                        title={t(ui.removeItem)}
                        className="shrink-0 rounded-full p-1.5 text-grey-400 hover:bg-red-50 hover:text-red-700 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                      <div className="flex items-center rounded-full border border-gold-200 bg-white" aria-label={t(ui.quantity)}>
                        <button
                          type="button"
                          onClick={() => setQty(product.id, line.qty - 1)}
                          disabled={line.qty <= 1}
                          aria-label={t(ui.decrease)}
                          className="p-2 text-charcoal-800 disabled:text-grey-200"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-8 text-center text-sm text-charcoal-900">{line.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(product.id, line.qty + 1)}
                          disabled={line.qty >= MAX_QTY}
                          aria-label={t(ui.increase)}
                          className="p-2 text-charcoal-800 disabled:text-grey-200"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <span className="text-lg text-charcoal-900">{formatPrice(product.price! * line.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-baseline justify-between border-t border-gold-200 pt-5">
              <span className="text-charcoal-800/70">{t(ui.total)}</span>
              <span className="font-serif text-2xl text-charcoal-900">{formatPrice(total)}</span>
            </div>
          </div>

          {/* შეკვეთის ფორმა */}
          <form onSubmit={onSubmit} className="rounded-[2rem] border border-gold-200/60 bg-cream-50 p-6 shadow-[0_20px_50px_-30px_rgba(43,40,37,0.35)] sm:p-8 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl text-charcoal-900">{t(ui.checkoutTitle)}</h2>
            <div className="mt-6 space-y-4">
              <label className="block text-sm text-charcoal-800">
                {t(ui.fullName)} *
                <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} autoComplete="name" maxLength={100} required />
              </label>
              <label className="block text-sm text-charcoal-800">
                {t(ui.phone)} *
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputCls}
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="5XX XX XX XX"
                  maxLength={20}
                  required
                />
              </label>
              <label className="block text-sm text-charcoal-800">
                {t(ui.emailOptional)}
                <input value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} type="email" autoComplete="email" maxLength={200} />
              </label>

              <fieldset>
                <legend className="text-sm text-charcoal-800">{t(ui.delivery)}</legend>
                <div className="mt-1.5 space-y-2">
                  <Choice name="delivery" checked={delivery === 'pickup'} onChange={() => setDelivery('pickup')} title={t(ui.pickup)} note={t(checkout.pickupNote)} />
                  <Choice name="delivery" checked={delivery === 'courier'} onChange={() => setDelivery('courier')} title={t(ui.courier)} note={t(checkout.courierNote)} />
                </div>
              </fieldset>
              {delivery === 'courier' && (
                <label className="block text-sm text-charcoal-800">
                  {t(ui.address)} *
                  <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} autoComplete="street-address" maxLength={300} required />
                </label>
              )}

              <fieldset>
                <legend className="text-sm text-charcoal-800">{t(ui.payment)}</legend>
                <div className="mt-1.5 space-y-2">
                  <Choice name="payment" checked={payment === 'cash'} onChange={() => setPayment('cash')} title={t(ui.payCash)} />
                  <Choice name="payment" checked={payment === 'transfer'} onChange={() => setPayment('transfer')} title={t(ui.payTransfer)} note={t(checkout.transferNote)} />
                </div>
              </fieldset>

              <label className="block text-sm text-charcoal-800">
                {t(ui.comment)}
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className={`${inputCls} min-h-[84px] resize-y`}
                  placeholder={t(ui.commentHint)}
                  maxLength={1000}
                />
              </label>
            </div>

            {error && <p className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{t(error)}</p>}

            <button
              type="submit"
              disabled={sending}
              className="mt-6 w-full rounded-full bg-charcoal-900 py-3.5 text-cream-50 hover:bg-gold-500 disabled:opacity-60 transition-colors duration-300"
            >
              {sending ? t(ui.sending) : `${t(ui.placeOrder)} · ${formatPrice(total)}`}
            </button>
            <p className="mt-4 text-center text-xs text-grey-400">{t(ui.orderNote)}</p>
            <a href={site.woltUrl} className="mt-3 block text-center text-sm text-gold-500 hover:text-charcoal-900 transition-colors">
              {t(ui.orWolt)} →
            </a>
          </form>
        </div>
      )}
    </Shell>
  );
}
