interface CloseRegistrationConfirmProps {
  batchLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Smaller text for the mobile switch. */
  compact?: boolean;
}

/**
 * Floating "are you sure" under the relief goods banner switch (overlays the page, nothing moves).
 * The switch's wrapper must be `relative`. Used for turning the banner off. Replaces window.confirm, which
 * browsers can silently block (then the switch could never be turned off).
 */
export function CloseRegistrationConfirm({ batchLabel, onConfirm, onCancel, compact = false }: CloseRegistrationConfirmProps) {
  const text = compact ? 'text-mobile-caption' : 'text-subtitle';
  const button = compact ? 'h-6 px-2.5' : 'h-8 px-4';
  const width = compact ? 'w-60' : 'w-80';
  return (
    <div
      role="alertdialog"
      aria-label={`Close registration for ${batchLabel}?`}
      className={`absolute top-full right-0 z-30 mt-1.5 flex flex-col items-end gap-1.5 rounded-card bg-white p-2.5 text-right shadow-raised ${width} ${text}`}
    >
      <p className="font-bold text-ink">Close registration for {batchLabel}?</p>
      <p className="text-black/70">
        The public form stops accepting requests and claimed records are cleared from the list. Unclaimed households stay
        in the queue.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className={`cursor-pointer rounded-full border border-black/20 font-bold text-ink hover:bg-surface ${button}`}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          autoFocus
          className={`cursor-pointer rounded-full bg-danger font-bold text-white hover:brightness-110 ${button}`}
        >
          Close registration
        </button>
      </div>
    </div>
  );
}
