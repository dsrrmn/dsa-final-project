import { useId } from 'react';
import { useSearchParams } from 'react-router';
import { ExitTab } from '../../../../components/ExitTab';
import { Modal } from '../../../../components/Modal';
import { DEMOGRAPHIC_VIEWS, isDemographicKey } from '../../../../data/demographics';
import type { DemographicKey } from '../../../../types/dashboard';
import { DemographicRecordsManager } from './DemographicRecordsManager';
import { DemographicsPanel } from './DemographicsPanel';
import { DemographicTab } from './DemographicTab';

interface DemographicsModalProps {
  onExit: () => void;
  /** Admin dashboard only: adds an "Edit records" tab (admin sign-in, then editing purok records). */
  editable?: boolean;
}

/** ?view= value of the admin's records tab. */
const MANAGE_VIEW = 'edit';

/**
 * Main Dashboard - Demographics (Figma 835:19826). The selected tab lives in ?view= so each
 * dashboard card opens its own tab; switching tabs replaces the history entry (local state).
 */
export function DemographicsModal({ onExit, editable = false }: DemographicsModalProps) {
  const titleId = useId();
  const [params, setParams] = useSearchParams();
  const raw = params.get('view');
  const managing = editable && raw === MANAGE_VIEW;
  const activeKey: DemographicKey = isDemographicKey(raw) ? raw : 'population';
  const view = DEMOGRAPHIC_VIEWS.find((item) => item.key === activeKey) ?? DEMOGRAPHIC_VIEWS[0];

  const select = (key: string) => setParams({ view: key }, { replace: true });

  return (
    <Modal onClose={onExit} labelledBy={titleId}>
      <div className="relative my-6 mr-exit-tab">
        <section className="flex h-modal-h w-modal flex-col rounded-modal bg-white px-18 pt-15 pb-12.25 shadow-sheet">
          <h2 id={titleId} className="sr-only">
            Demographics
          </h2>
          <div role="tablist" aria-label="Demographic group" className="flex gap-3">
            {DEMOGRAPHIC_VIEWS.map((item) => (
              <DemographicTab key={item.key} view={item} active={!managing && item.key === activeKey} onSelect={() => select(item.key)} />
            ))}
            {editable && (
              <button
                type="button"
                role="tab"
                aria-selected={managing}
                onClick={() => select(MANAGE_VIEW)}
                className={`flex h-16.75 cursor-pointer items-center rounded-card border px-5 text-body font-bold shadow-card transition-colors ${
                  managing ? 'border-navy bg-navy text-white' : 'border-navy/30 bg-white text-navy hover:bg-slate-50'
                }`}
              >
                Edit records
              </button>
            )}
          </div>
          <div className="mt-9.25 flex min-h-0 flex-1">{managing ? <DemographicRecordsManager /> : <DemographicsPanel view={view} />}</div>
        </section>
        <ExitTab onExit={onExit} className="absolute top-7 left-full" />
      </div>
    </Modal>
  );
}
