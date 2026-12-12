import { useState } from 'react';
import { setReliefBannerActive, useReliefStatus } from '../../../../../lib/reliefBanner';
import { CloseRegistrationConfirm } from '../CloseRegistrationConfirm';

/**
 * "Activate Relief Goods Banner" pill (Figma 2221:17326): navy with a green dot while off,
 * green "Relief Goods Banner Active" with a white dot while on. On opens registration for the
 * current batch; off asks first, then closes it. The state lives on the server.
 */
export function ReliefBannerButton({ onChanged }: { onChanged?: () => void }) {
  const status = useReliefStatus();
  const active = status?.open ?? false;
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const batch = status ? `Batch ${String(status.batchNumber).padStart(2, '0')}` : '';

  const change = async () => {
    if (busy || !status) return;
    setConfirming(false);
    setBusy(true);
    setError(null);
    try {
      await setReliefBannerActive(!active);
      onChanged?.();
    } catch {
      setError("Couldn't change the banner. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex flex-col items-end">
      <button
        type="button"
        role="switch"
        aria-checked={active}
        aria-busy={busy}
        disabled={busy || !status}
        title={status ? `${batch} · ${active ? 'Registration open' : 'Registration closed'}` : 'Loading…'}
        onClick={() => (active ? setConfirming((open) => !open) : void change())}
        className={`flex h-control w-78 cursor-pointer items-center gap-2.75 rounded-full pl-6.25 text-body font-semibold whitespace-nowrap text-white transition-colors disabled:cursor-wait disabled:opacity-70 ${
          active ? 'bg-rq-banner-on hover:bg-rq-banner-on-hover' : 'bg-rq-banner hover:bg-navy'
        }`}
      >
        <span aria-hidden className={`size-2.5 rounded-full ${active ? 'bg-white' : 'bg-rq-banner-on'}`} />
        {active ? 'Relief Goods Banner Active' : 'Activate Relief Goods Banner'}
      </button>
      {confirming && status && (
        <CloseRegistrationConfirm batchLabel={batch} onConfirm={() => void change()} onCancel={() => setConfirming(false)} />
      )}
      {error && (
        <span role="alert" className="absolute top-full right-2 mt-1 text-subtitle whitespace-nowrap text-aq-high-title">
          {error}
        </span>
      )}
    </div>
  );
}
