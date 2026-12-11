import { useState } from 'react';
import goBagIcon from '../../../assets/info-center/go-bag-icon.svg';
import { Checkbox } from '../../../components/Checkbox';
import { GO_BAG_COLUMNS, goBagReadiness } from '../../../data/informationCenter';
import { ReadinessRing } from './ReadinessRing';

interface GoBagChecklistProps {
  className?: string;
}

const TOTAL_ITEMS = GO_BAG_COLUMNS.flat().length;

/** Emergency Go-Bag checklist. Checkboxes are local state only; the ring shows how many are ticked. */
export function GoBagChecklist({ className = '' }: GoBagChecklistProps) {
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());

  const toggle = (id: string, isChecked: boolean) =>
    setChecked((current) => {
      const nextChecked = new Set(current);
      if (isChecked) nextChecked.add(id);
      else nextChecked.delete(id);
      return nextChecked;
    });

  return (
    <section aria-labelledby="go-bag-title" className={`relative flex flex-col ${className}`}>
      <div className="absolute inset-x-0 top-0 h-62.5 rounded-info bg-navy shadow-raised" />
      <header className="relative flex h-12 items-center gap-4.25 pl-4.5">
        <img src={goBagIcon} alt="" width={20} height={28} />
        <h2 id="go-bag-title" className="font-display leading-4.5 font-bold text-white uppercase">
          Emergency Go-Bag Checklist
        </h2>
      </header>
      {/* Shift columns left to widen column gaps while keeping the progress ring fixed and slightly further from the last column. */}
      <div className="relative flex h-50.5 items-center rounded-info bg-white pl-4 pr-[max(1.25rem,(100%-58.75rem)/2)] min-[1400px]:pl-4.5 min-[1400px]:pr-[max(1.5rem,(100%-58.75rem)/2)] shadow-raised">
        <div className="flex h-full w-full items-center justify-between gap-2">
          {GO_BAG_COLUMNS.map((column) => (
            <ul key={column[0].id} className="flex min-w-0 flex-col self-start pt-6 font-heading">
              {column.map((item) => (
                <li key={item.id} className="flex h-7.5 items-center">
                  <Checkbox
                    id={`go-bag-${item.id}`}
                    size="sm"
                    checked={checked.has(item.id)}
                    onChange={(isChecked) => toggle(item.id, isChecked)}
                  >
                    {item.label}
                  </Checkbox>
                </li>
              ))}
            </ul>
          ))}
          <div className="ml-2 shrink-0 min-[1400px]:ml-2.5">
            <ReadinessRing
              value={goBagReadiness(checked.size, TOTAL_ITEMS)}
              progress={TOTAL_ITEMS === 0 ? 0 : (checked.size / TOTAL_ITEMS) * 100}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
