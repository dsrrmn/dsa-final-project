import addIcon from '../../../../assets/admin/inventory/add-navy.svg';
import archiveIcon from '../../../../assets/admin/inventory/archive-navy.svg';

interface ReadyBundlesHeroProps {
  total: number;
  /** Opens the Add bundle popup. Left out in the Mayor view, which hides Add. */
  onAdd?: () => void;
  /** Opens the Bundle Archive popup. */
  onArchive: () => void;
}

const ACTION =
  'flex h-10.5 cursor-pointer items-center gap-3 rounded-card bg-white px-4.5 type-button text-navy hover:brightness-95';

/** Navy summary card at the top of the Bundles tab (Figma 2370:6465): ready-bundle total, Archive and Add. */
export function ReadyBundlesHero({ total, onAdd, onArchive }: ReadyBundlesHeroProps) {
  return (
    <section className="relative flex h-59.25 flex-col rounded-info bg-navy pt-6.5 pl-11.5 text-white shadow-control">
      <p className="text-body leading-tight text-white/50">PRE - PACKED RESPONSE KITS</p>
      <h1 className="mt-2.5 text-card-title leading-tight font-bold">READY BUNDLES</h1>
      <p className="mt-1 text-bundle-total leading-none font-bold">{total}</p>
      <p className="mt-4 text-input leading-tight text-white/50">bundles available for deployment</p>
      <div className="absolute top-8.75 right-10 flex gap-6.5">
        <button type="button" onClick={onArchive} className={ACTION}>
          <img src={archiveIcon} alt="" className="size-6" />
          Archive
        </button>
        {onAdd && (
          <button type="button" onClick={onAdd} className={`${ACTION} w-30.25 gap-4.5`}>
            <img src={addIcon} alt="" className="h-4.5 w-4.25" />
            Add
          </button>
        )}
      </div>
    </section>
  );
}
