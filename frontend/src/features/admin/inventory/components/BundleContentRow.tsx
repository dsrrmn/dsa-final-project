interface BundleContentRowProps {
  name: string;
  perBundle: number;
  unit: string;
  onRemove?: () => void;
}

/** One checked item in "Bundle contents": name, quantity per bundle, and remove button. */
export function BundleContentRow({ name, perBundle, unit, onRemove }: BundleContentRowProps) {
  return (
    <li className="flex h-9 items-center rounded-nav bg-field-fill pr-2 pl-3 text-label font-bold text-navy">
      <span className="flex-1">{name}</span>
      <span className="w-18 text-center">{perBundle}</span>
      <span className="w-27.5 text-caption font-normal text-catalog-ink">{unit} / bundle</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
          className="ml-2 flex size-6 cursor-pointer items-center justify-center rounded-full text-subtitle font-bold text-catalog-ink hover:bg-red-50 hover:text-red-700"
        >
          ×
        </button>
      )}
    </li>
  );
}
