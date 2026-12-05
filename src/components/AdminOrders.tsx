import { useCallback, useEffect, useState } from 'react';
import { Phone, RefreshCw } from 'lucide-react';
import { formatPrice } from '@/data/content';
import { supabase } from '@/lib/supabase';

/* ადმინის გვერდის „შეკვეთები“ ჩანართი — მხოლოდ ქართულად. */

type OrderStatus = 'new' | 'confirmed' | 'completed' | 'cancelled';

type Order = {
  id: number;
  created_at: string;
  customer_name: string;
  phone: string;
  email: string;
  delivery: 'pickup' | 'courier';
  address: string;
  payment: 'cash' | 'transfer';
  comment: string;
  items: { id: string; name_ka: string; price: number; qty: number }[];
  total: number;
  status: OrderStatus;
  lang: string;
};

const statusLabels: Record<OrderStatus, string> = {
  new: 'ახალი',
  confirmed: 'დადასტურებული',
  completed: 'დასრულებული',
  cancelled: 'გაუქმებული',
};

const statusColors: Record<OrderStatus, string> = {
  new: 'bg-gold-400 text-cream-50',
  confirmed: 'bg-sage-300 text-charcoal-900',
  completed: 'bg-grey-200 text-charcoal-800',
  cancelled: 'bg-red-50 text-red-700',
};

const filters: { id: OrderStatus | 'all'; label: string }[] = [
  { id: 'new', label: 'ახალი' },
  { id: 'confirmed', label: 'დადასტურებული' },
  { id: 'completed', label: 'დასრულებული' },
  { id: 'cancelled', label: 'გაუქმებული' },
  { id: 'all', label: 'ყველა' },
];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('ka-GE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('new');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(300);
    if (error) console.error('შეკვეთების ჩატვირთვა ვერ მოხერხდა', error);
    setFailed(Boolean(error));
    setOrders((data as Order[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(order: Order, status: OrderStatus) {
    setBusyId(order.id);
    const { error } = await supabase.from('orders').update({ status }).eq('id', order.id);
    if (error) alert('სტატუსი ვერ შეიცვალა. სცადეთ თავიდან.');
    else setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
    setBusyId(null);
    window.dispatchEvent(new Event('leville-orders-changed'));
  }

  const count = (id: OrderStatus | 'all') => (id === 'all' ? orders.length : orders.filter((o) => o.status === id).length);
  const visible = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-4 py-2 text-sm transition-colors ${
              filter === f.id ? 'border-charcoal-900 bg-charcoal-900 text-cream-50' : 'border-gold-200 text-charcoal-800 hover:border-gold-400'
            }`}
          >
            {f.label} <span className="opacity-60">{count(f.id)}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={load}
          title="განახლება"
          aria-label="განახლება"
          className="ml-auto rounded-full p-2 text-charcoal-800 hover:bg-gold-200/50 transition-colors"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {failed && (
        <p className="mt-6 rounded-2xl bg-red-50 px-5 py-3 text-sm text-red-700">
          შეკვეთები ვერ ჩაიტვირთა. თუ ეს პირველად ხდება — Supabase-ში orders.sql ჯერ გასაშვებია.
        </p>
      )}

      {!loading && !failed && visible.length === 0 && (
        <p className="mt-6 rounded-[2rem] border border-gold-200/50 bg-cream-100 px-8 py-10 text-center text-charcoal-800/70">
          აქ შეკვეთები არ არის.
        </p>
      )}

      <ul className="mt-6 space-y-4">
        {visible.map((o) => (
          <li key={o.id} className={`rounded-3xl border border-gold-200/60 bg-cream-100 p-5 sm:p-6 ${busyId === o.id ? 'opacity-50' : ''}`}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-serif text-xl text-charcoal-900">#{o.id}</span>
              <span className={`rounded-full px-3 py-1 text-xs ${statusColors[o.status]}`}>{statusLabels[o.status]}</span>
              <span className="text-sm text-grey-400">{formatDate(o.created_at)}</span>
              {o.lang === 'en' && <span className="rounded-full border border-gold-200 px-2 py-0.5 text-xs text-charcoal-800/70">ENG</span>}
              <select
                value={o.status}
                disabled={busyId === o.id}
                onChange={(e) => setStatus(o, e.target.value as OrderStatus)}
                aria-label="სტატუსის შეცვლა"
                className="ml-auto rounded-full border border-gold-200 bg-white px-4 py-2 text-sm text-charcoal-900 outline-none focus:border-gold-400"
              >
                {(Object.keys(statusLabels) as OrderStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {statusLabels[s]}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1 text-sm text-charcoal-800">
                <p className="text-base text-charcoal-900">{o.customer_name}</p>
                <a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1.5 text-gold-500 hover:text-charcoal-900">
                  <Phone size={14} /> {o.phone}
                </a>
                {o.email && <p className="break-all text-charcoal-800/70">{o.email}</p>}
                <p>
                  <span className="text-grey-400">მიღება:</span>{' '}
                  {o.delivery === 'pickup' ? 'მაღაზიიდან გატანა' : `კურიერით — ${o.address}`}
                </p>
                <p>
                  <span className="text-grey-400">გადახდა:</span> {o.payment === 'cash' ? 'ადგილზე' : 'საბანკო გადარიცხვა'}
                </p>
                {o.comment && (
                  <p className="whitespace-pre-line rounded-2xl bg-cream-50 px-3 py-2">
                    <span className="text-grey-400">კომენტარი:</span> {o.comment}
                  </p>
                )}
              </div>
              <div className="text-sm">
                <ul className="space-y-1.5">
                  {o.items.map((item, i) => (
                    <li key={`${item.id}-${i}`} className="flex justify-between gap-3">
                      <span className="text-charcoal-800">
                        {item.name_ka} {item.qty > 1 && <span className="text-grey-400">× {item.qty}</span>}
                      </span>
                      <span className="shrink-0 text-charcoal-900">{formatPrice(Number(item.price) * item.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex justify-between border-t border-gold-200 pt-3">
                  <span className="text-grey-400">ჯამი</span>
                  <span className="font-serif text-lg text-charcoal-900">{formatPrice(Number(o.total))}</span>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
