import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { categories, formatPrice } from '@/data/content';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  removeProductImage,
  rowToProduct,
  uploadProductImage,
  useProducts,
  type ProductInput,
  type ProductRow,
} from '@/lib/products';
import ImagePlaceholder from './ImagePlaceholder';
import AdminOrders from './AdminOrders';

/* ადმინის გვერდი (#/admin) — მხოლოდ ქართულად, მაღაზიის მფლობელისთვის. */

const fieldCls =
  'w-full rounded-2xl border border-gold-200 bg-white px-4 py-2.5 text-charcoal-900 outline-none focus:border-gold-400 transition-colors';
const inputCls = `mt-1.5 ${fieldCls}`;

const categoryName = (id: string | null) => categories.find((c) => c.id === id)?.name.ka ?? 'კატეგორიის გარეშე';

type FormState = {
  category: string;
  name_ka: string;
  name_en: string;
  purity_ka: string;
  purity_en: string;
  price: string;
  old_price: string;
  sold_out: boolean;
  published: boolean;
};

const emptyForm: FormState = {
  category: categories[0].id,
  name_ka: '',
  name_en: '',
  purity_ka: '',
  purity_en: '',
  price: '',
  old_price: '',
  sold_out: false,
  published: true,
};

function toForm(r: ProductRow): FormState {
  return {
    category: r.category ?? '',
    name_ka: r.name_ka,
    name_en: r.name_en,
    purity_ka: r.purity_ka,
    purity_en: r.purity_en,
    price: r.price === null ? '' : String(Number(r.price)),
    old_price: r.old_price === null ? '' : String(Number(r.old_price)),
    sold_out: r.sold_out,
    published: r.published,
  };
}

/** "54", "54,50" → 54 / 54.5; ცარიელი → null; არასწორი → NaN */
function parsePrice(value: string): number | null {
  const v = value.trim().replace(',', '.').replace('₾', '').trim();
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN;
}

function ProductEditor({ row, onClose }: { row: ProductRow | null; onClose: () => void }) {
  const { reload } = useProducts();
  const [form, setForm] = useState<FormState>(row ? toForm(row) : emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(row?.image_url ?? null);
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !saving && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, saving]);

  // ახალი ფოტოს წინასწარი ნახვა
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const price = parsePrice(form.price);
    const oldPrice = parsePrice(form.old_price);
    if (!form.name_ka.trim()) return setError('ჩაწერეთ ნივთის სახელი.');
    if (Number.isNaN(price) || Number.isNaN(oldPrice)) return setError('ფასი ჩაწერეთ მხოლოდ ციფრებით, მაგ. 54 ან 54.50');
    if (oldPrice !== null && (price === null || oldPrice <= price))
      return setError('ძველი ფასი ახალ ფასზე მეტი უნდა იყოს (ან დატოვეთ ცარიელი).');

    setSaving(true);
    try {
      let imageUrl = removeImage ? null : (row?.image_url ?? null);
      if (file) imageUrl = await uploadProductImage(file);

      const input: ProductInput = {
        category: form.category || null,
        name_ka: form.name_ka.trim(),
        name_en: form.name_en.trim(),
        purity_ka: form.purity_ka.trim(),
        purity_en: form.purity_en.trim(),
        price,
        old_price: oldPrice,
        image_url: imageUrl,
        sold_out: form.sold_out,
        published: form.published,
      };
      const { error: dbError } = row
        ? await supabase.from('products').update(input).eq('id', row.id)
        : await supabase.from('products').insert(input);
      if (dbError) {
        if (file && imageUrl) await removeProductImage(imageUrl);
        throw dbError;
      }
      // ძველი ფოტო აღარ გვჭირდება
      if (row?.image_url && row.image_url !== imageUrl) await removeProductImage(row.image_url);
      await reload();
      onClose();
    } catch (err) {
      console.error(err);
      setError('შენახვა ვერ მოხერხდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.');
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-charcoal-900/40 px-4 py-8 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="editor-title" className="relative w-full max-w-2xl rounded-[2rem] bg-cream-50 p-6 shadow-2xl sm:p-10">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="დახურვა"
          className="absolute right-5 top-5 rounded-full p-1.5 text-grey-400 hover:text-charcoal-900 transition-colors"
        >
          <X size={20} />
        </button>
        <h2 id="editor-title" className="font-serif text-2xl sm:text-3xl text-charcoal-900">
          {row ? 'ნივთის შეცვლა' : 'ახალი ნივთი'}
        </h2>

        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          {/* ფოტო */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-40 w-full shrink-0 overflow-hidden rounded-2xl border border-gold-200 bg-cream-100 sm:w-40">
              {preview && !removeImage ? (
                <img src={preview.startsWith('/') ? import.meta.env.BASE_URL + preview.slice(1) : preview} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-grey-400">ფოტო არ არის</div>
              )}
            </div>
            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold-300 px-5 py-2.5 text-sm text-charcoal-900 hover:bg-gold-200/50 transition-colors">
                <ImagePlus size={18} />
                {preview && !removeImage ? 'ფოტოს შეცვლა' : 'ფოტოს არჩევა'}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setFile(f);
                      setRemoveImage(false);
                    }
                  }}
                />
              </label>
              {preview && !removeImage && (
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setRemoveImage(true);
                  }}
                  className="block text-sm text-grey-400 hover:text-red-700"
                >
                  ფოტოს მოშორება
                </button>
              )}
              <p className="text-xs text-grey-400">საუკეთესოა კვადრატული ან ჰორიზონტალური ფოტო.</p>
            </div>
          </div>

          <label className="block text-sm text-charcoal-800">
            კატეგორია
            <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputCls}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name.ka}
                </option>
              ))}
              <option value="">კატეგორიის გარეშე (მხოლოდ მთავარ გვერდზე)</option>
            </select>
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm text-charcoal-800">
              სახელი (ქართულად) *
              <input value={form.name_ka} onChange={(e) => set('name_ka', e.target.value)} className={inputCls} required />
            </label>
            <label className="block text-sm text-charcoal-800">
              სახელი (ინგლისურად)
              <input value={form.name_en} onChange={(e) => set('name_en', e.target.value)} className={inputCls} placeholder="თუ ცარიელია — ქართული გამოჩნდება" />
            </label>
            <label className="block text-sm text-charcoal-800">
              სინჯი / მასალა (ქართულად)
              <input value={form.purity_ka} onChange={(e) => set('purity_ka', e.target.value)} className={inputCls} placeholder="მაგ. 925 სინჯი ვერცხლი" />
            </label>
            <label className="block text-sm text-charcoal-800">
              სინჯი / მასალა (ინგლისურად)
              <input value={form.purity_en} onChange={(e) => set('purity_en', e.target.value)} className={inputCls} placeholder="e.g. 925 sterling silver" />
            </label>
            <label className="block text-sm text-charcoal-800">
              ფასი (₾)
              <input value={form.price} onChange={(e) => set('price', e.target.value)} className={inputCls} inputMode="decimal" placeholder="მაგ. 54" />
            </label>
            <label className="block text-sm text-charcoal-800">
              ძველი ფასი — ფასდაკლებისთვის (₾)
              <input value={form.old_price} onChange={(e) => set('old_price', e.target.value)} className={inputCls} inputMode="decimal" placeholder="ცარიელი — ფასდაკლება არ არის" />
            </label>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:gap-8">
            <label className="flex items-center gap-3 text-sm text-charcoal-800">
              <input type="checkbox" checked={form.published} onChange={(e) => set('published', e.target.checked)} className="h-5 w-5 accent-gold-500" />
              საიტზე ჩანს
            </label>
            <label className="flex items-center gap-3 text-sm text-charcoal-800">
              <input type="checkbox" checked={form.sold_out} onChange={(e) => set('sold_out', e.target.checked)} className="h-5 w-5 accent-gold-500" />
              გაყიდულია
            </label>
          </div>

          {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={saving} className="rounded-full border border-gold-200 px-8 py-3 text-charcoal-800 hover:bg-cream-100 transition-colors">
              გაუქმება
            </button>
            <button type="submit" disabled={saving} className="rounded-full bg-charcoal-900 px-8 py-3 text-cream-50 hover:bg-gold-500 disabled:opacity-60 transition-colors duration-300">
              {saving ? 'ინახება…' : 'შენახვა'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ProductList() {
  const { rows, loading, reload } = useProducts();
  const [editing, setEditing] = useState<ProductRow | 'new' | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (category === 'all' || (r.category ?? '') === category) &&
        (!q || r.name_ka.toLowerCase().includes(q) || r.name_en.toLowerCase().includes(q)),
    );
  }, [rows, query, category]);

  async function quickUpdate(row: ProductRow, change: Partial<ProductInput>) {
    setBusyId(row.id);
    const { error } = await supabase.from('products').update(change).eq('id', row.id);
    if (error) alert('ვერ შეინახა. სცადეთ თავიდან.');
    await reload();
    setBusyId(null);
  }

  async function onDelete(row: ProductRow) {
    if (!confirm(`წავშალოთ „${row.name_ka}“? ამის დაბრუნება შეუძლებელია.`)) return;
    setBusyId(row.id);
    const { error } = await supabase.from('products').delete().eq('id', row.id);
    if (error) alert('წაშლა ვერ მოხერხდა. სცადეთ თავიდან.');
    else await removeProductImage(row.image_url);
    await reload();
    setBusyId(null);
  }

  const toggleCls = (on: boolean) =>
    `rounded-full border px-3 py-1 text-xs transition-colors ${on ? 'border-gold-400 bg-gold-400 text-cream-50' : 'border-gold-200 text-charcoal-800/70 hover:border-gold-400'}`;

  return (
    <>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-charcoal-900 px-6 py-3 text-cream-50 hover:bg-gold-500 transition-colors duration-300"
        >
          <Plus size={18} /> ახალი ნივთი
        </button>
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-grey-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ძებნა სახელით" className={`${fieldCls} pl-11`} />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${fieldCls} sm:w-56`}>
          <option value="all">ყველა კატეგორია</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name.ka}
            </option>
          ))}
          <option value="">კატეგორიის გარეშე</option>
        </select>
      </div>

      <p className="mt-4 text-sm text-grey-400">
        სულ {rows.length} ნივთი{visible.length !== rows.length && ` · ნაჩვენებია ${visible.length}`}
      </p>

      {!loading && rows.length === 0 && (
        <p className="mt-6 rounded-[2rem] border border-gold-200/50 bg-cream-100 px-8 py-10 text-center text-charcoal-800/70">
          ნივთები ჯერ არ არის. დააჭირეთ „ახალი ნივთი“.
        </p>
      )}

      <ul className="mt-4 space-y-3">
        {visible.map((row) => {
          const p = rowToProduct(row);
          return (
            <li
              key={row.id}
              className={`flex flex-col gap-4 rounded-3xl border border-gold-200/60 bg-cream-100 p-4 sm:flex-row sm:items-center ${busyId === row.id ? 'opacity-50' : ''} ${row.published ? '' : 'border-dashed'}`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <ImagePlaceholder image={p.image} label=" " className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0">
                  <p className="truncate font-serif text-lg text-charcoal-900">{row.name_ka}</p>
                  <p className="text-xs text-gold-500">{categoryName(row.category)}</p>
                  <p className="mt-1 text-sm text-charcoal-800">
                    {p.price !== null ? formatPrice(p.price) : <span className="text-grey-400">ფასი არ წერია</span>}
                    {p.oldPrice !== null && <span className="ml-2 text-grey-400 line-through">{formatPrice(p.oldPrice)}</span>}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" disabled={busyId === row.id} onClick={() => quickUpdate(row, { published: !row.published })} className={toggleCls(row.published)}>
                  {row.published ? 'საიტზე ჩანს' : 'დამალულია'}
                </button>
                <button type="button" disabled={busyId === row.id} onClick={() => quickUpdate(row, { sold_out: !row.sold_out })} className={toggleCls(row.sold_out)}>
                  {row.sold_out ? 'გაყიდულია' : 'მარაგშია'}
                </button>
                <button type="button" onClick={() => setEditing(row)} aria-label="შეცვლა" title="შეცვლა" className="rounded-full p-2 text-charcoal-800 hover:bg-gold-200/50 transition-colors">
                  <Pencil size={18} />
                </button>
                <button type="button" disabled={busyId === row.id} onClick={() => onDelete(row)} aria-label="წაშლა" title="წაშლა" className="rounded-full p-2 text-grey-400 hover:bg-red-50 hover:text-red-700 transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {editing && <ProductEditor row={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function AdminTabs() {
  const [tab, setTab] = useState<'orders' | 'products'>('orders');
  const tabCls = (active: boolean) =>
    `rounded-full px-5 py-2.5 text-sm transition-colors ${active ? 'bg-gold-400 text-cream-50' : 'text-charcoal-800 hover:text-gold-500'}`;
  return (
    <>
      <div className="mt-8 inline-flex rounded-full border border-gold-200 p-1">
        <button type="button" onClick={() => setTab('orders')} className={tabCls(tab === 'orders')}>
          შეკვეთები
        </button>
        <button type="button" onClick={() => setTab('products')} className={tabCls(tab === 'products')}>
          ნივთები
        </button>
      </div>
      {tab === 'orders' ? <AdminOrders /> : <ProductList />}
    </>
  );
}

export default function AdminPage() {
  const { user, ready, isAdmin, openAuth } = useAuth();

  let body;
  if (!ready) {
    body = null;
  } else if (!user) {
    body = (
      <div className="mt-10 rounded-[2rem] border border-gold-200/50 bg-cream-100 px-8 py-14 text-center">
        <p className="text-charcoal-800/70">ნივთების სამართავად შედით ანგარიშზე.</p>
        <button type="button" onClick={openAuth} className="mt-6 rounded-full bg-charcoal-900 px-8 py-3 text-cream-50 hover:bg-gold-500 transition-colors duration-300">
          შესვლა
        </button>
      </div>
    );
  } else if (!isAdmin) {
    body = (
      <p className="mt-10 rounded-[2rem] border border-gold-200/50 bg-cream-100 px-8 py-14 text-center text-charcoal-800/70">
        ამ ანგარიშს ნივთების მართვის უფლება არ აქვს.
      </p>
    );
  } else {
    body = <AdminTabs />;
  }

  return (
    <main className="pt-16 lg:pt-20">
      <section className="py-10 lg:py-16">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <a href="#hero" className="text-sm text-gold-500 hover:text-charcoal-900 transition-colors duration-300">
            ← მთავარი გვერდი
          </a>
          <h1 className="mt-8 font-serif text-3xl lg:text-4xl text-charcoal-900">მართვა</h1>
          <div className="mt-5 h-px w-16 bg-gold-300" />
          {body}
        </div>
      </section>
    </main>
  );
}
