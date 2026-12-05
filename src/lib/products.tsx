import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { fallbackProducts, type Product } from '@/data/content';
import { supabase } from './supabase';

/** ერთი ჩანაწერი Supabase-ის `products` ცხრილში. */
export type ProductRow = {
  id: string;
  category: string | null;
  name_ka: string;
  name_en: string;
  purity_ka: string;
  purity_en: string;
  price: number | null;
  old_price: number | null;
  image_url: string | null;
  sold_out: boolean;
  published: boolean;
};

export type ProductInput = Omit<ProductRow, 'id'>;

const BUCKET = 'product-images';

// eslint-disable-next-line react-refresh/only-export-components
export function rowToProduct(r: ProductRow): Product {
  // ინგლისური თუ არ წერია — ქართული გამოჩნდეს.
  const name = { ka: r.name_ka, en: r.name_en || r.name_ka };
  const purity = r.purity_ka || r.purity_en ? { ka: r.purity_ka || r.purity_en, en: r.purity_en || r.purity_ka } : null;
  return {
    id: r.id,
    category: r.category,
    name,
    purity,
    price: r.price === null ? null : Number(r.price),
    oldPrice: r.old_price === null ? null : Number(r.old_price),
    image: { src: r.image_url ?? '', alt: name, placeholder: !r.image_url },
    soldOut: r.sold_out,
    published: r.published,
  };
}

type ProductsContextValue = {
  /** ყველა ჩატვირთული ნივთი (ადმინისთვის — დამალულებიც) */
  all: Product[];
  rows: ProductRow[];
  /** საიტზე გამოსაჩენი ნივთები */
  products: Product[];
  loading: boolean;
  reload: () => Promise<void>;
};

const ProductsContext = createContext<ProductsContextValue | null>(null);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [rows, setRows] = useState<ProductRow[] | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('ნივთების ჩატვირთვა ვერ მოხერხდა', error);
      setRows(null);
    } else {
      setRows(data as ProductRow[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
    // შესვლა/გასვლისას თავიდან ვტვირთავთ (ადმინი დამალულ ნივთებსაც ხედავს).
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') reload();
    });
    return () => data.subscription.unsubscribe();
  }, [reload]);

  const value = useMemo<ProductsContextValue>(() => {
    const all = rows ? rows.map(rowToProduct) : fallbackProducts;
    return { all, rows: rows ?? [], products: all.filter((p) => p.published), loading, reload };
  }, [rows, loading, reload]);

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used inside ProductsProvider');
  return ctx;
}

/* ---------- ადმინისთვის ---------- */

/** ფოტოს ვამცირებთ (მაქს. 1400px) და WebP-ად ვინახავთ — საიტი სწრაფად იტვირთება. */
async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const toBlob = (type: string) => new Promise<Blob | null>((res) => canvas.toBlob(res, type, 0.85));
  const blob = (await toBlob('image/webp')) ?? (await toBlob('image/jpeg'));
  if (!blob) throw new Error('image');
  return blob;
}

// eslint-disable-next-line react-refresh/only-export-components
export async function uploadProductImage(file: File): Promise<string> {
  const blob = await shrinkImage(file);
  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type });
  if (error) throw error;
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** ატვირთული ფოტოს წაშლა (საიტის საკუთარ /images/ ფაილებს არ ეხება). */
// eslint-disable-next-line react-refresh/only-export-components
export async function removeProductImage(url: string | null) {
  const marker = `/object/public/${BUCKET}/`;
  if (!url || !url.includes(marker)) return;
  const { error } = await supabase.storage.from(BUCKET).remove([url.split(marker)[1]]);
  if (error) console.error('ფოტოს წაშლა ვერ მოხერხდა', error);
}
