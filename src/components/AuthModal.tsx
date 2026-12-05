import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { ui } from '@/data/ui';
import { useAuth } from '@/lib/auth';
import { useLang, type Localized } from '@/lib/lang';

type Mode = 'signin' | 'signup';

export default function AuthModal() {
  const { authOpen, closeAuth, signIn, signUp } = useAuth();
  const { t } = useLang();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Localized | null>(null);
  const [notice, setNotice] = useState<Localized | null>(null);

  // ფანჯრის გახსნისას ძველი შეტყობინებების გასუფთავება
  useEffect(() => {
    if (authOpen) {
      setError(null);
      setNotice(null);
      setPassword('');
    }
  }, [authOpen]);

  // Esc-ით დახურვა
  useEffect(() => {
    if (!authOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAuth();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authOpen, closeAuth]);

  if (!authOpen) return null;

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    if (mode === 'signin') {
      const err = await signIn(email.trim(), password);
      if (err) setError(err);
      else closeAuth();
    } else {
      const { error: err, needsConfirmation } = await signUp(email.trim(), password);
      if (err) setError(err);
      else if (needsConfirmation) {
        setNotice(ui.accountCreated);
        setMode('signin');
      } else closeAuth();
    }
    setBusy(false);
  };

  const inputCls =
    'mt-2 w-full rounded-2xl border border-gold-200 bg-cream-50 px-5 py-3 text-charcoal-900 outline-none focus:border-gold-400 transition-colors';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-charcoal-900/40 px-6 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && closeAuth()}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="auth-title" className="relative w-full max-w-md rounded-[2rem] bg-cream-50 p-10 shadow-2xl">
        <button
          type="button"
          onClick={closeAuth}
          aria-label={t(ui.close)}
          className="absolute right-6 top-6 rounded-full p-1.5 text-grey-400 hover:text-charcoal-900 transition-colors"
        >
          <X size={20} />
        </button>

        <h2 id="auth-title" className="text-center font-serif text-3xl text-charcoal-900">
          {t(mode === 'signin' ? ui.login : ui.register)}
        </h2>
        <p className="mt-3 text-center text-sm text-charcoal-800/70">
          {t(ui.authSubtitle)}
        </p>

        <div className="mt-8 grid grid-cols-2 rounded-full border border-gold-200 p-1 text-sm">
          {(['signin', 'signup'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={`rounded-full py-2 transition-colors ${
                mode === m ? 'bg-gold-400 text-cream-50' : 'text-charcoal-800/70 hover:text-charcoal-900'
              }`}
            >
              {t(m === 'signin' ? ui.login : ui.register)}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block text-sm text-charcoal-800">
            {t(ui.email)}
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </label>
          <label className="block text-sm text-charcoal-800">
            {t(ui.password)}
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
            {mode === 'signup' && <span className="mt-1.5 block text-xs text-grey-400">{t(ui.passwordHint)}</span>}
          </label>

          {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{t(error)}</p>}
          {notice && <p className="rounded-2xl bg-sage-100 px-4 py-3 text-sm text-charcoal-800">{t(notice)}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-charcoal-900 py-3.5 text-cream-50 hover:bg-gold-500 disabled:opacity-60 transition-colors duration-300"
          >
            {t(busy ? ui.pleaseWait : mode === 'signin' ? ui.login : ui.createAccount)}
          </button>
        </form>
      </div>
    </div>
  );
}
