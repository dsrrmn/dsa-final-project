import { useState } from 'react';
import railCurrent from '../../../assets/mayor/rail-current.svg';
import railDone from '../../../assets/mayor/rail-done.svg';
import railPending from '../../../assets/mayor/rail-pending.svg';
import sentIcon from '../../../assets/mayor/sent.svg';
import successIcon from '../../../assets/mayor/success.svg';
import {
  RESTOCK_SUPPLIERS,
  STAGES,
  STAGE_DETAIL,
  type Dispatch,
  type EvacuationCenterRelief,
  type MovementLog,
  type Shortfall,
} from '../../../data/mayor/dashboard';
import { formatDate } from '../../../lib/dates';
import { activityTime } from '../useMayorDashboard';
import { InputField, SelectField } from './FormControls';
import { MayorModal } from './MayorModal';
import { CategoryTag, Note, PillButton, ProgressBar, SecondaryButton, StatTile, StatusPill } from './ui';
import { formatNumber, servedFill } from '../format';

const centerName = (center: EvacuationCenterRelief | undefined) => center?.barangay ?? 'the evacuation center';

/* ------------------------------------------------------------------ Dispatch created (297:3226) */

export function DispatchCreatedModal({
  dispatch,
  center,
  onClose,
  onTrack,
}: {
  dispatch: Dispatch;
  center: EvacuationCenterRelief | undefined;
  onClose: () => void;
  onTrack: () => void;
}) {
  return (
    <MayorModal
      title="Dispatch created"
      subtitle={`${dispatch.code} is now being packed`}
      width="narrow"
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onClose}>Done</SecondaryButton>
          <PillButton onClick={onTrack}>Track dispatch</PillButton>
        </>
      }
    >
      <img src={successIcon} alt="" width={72} height={72} />
      <StatTile label="Item" value={`${dispatch.item} × ${formatNumber(dispatch.quantity)}`} />
      <div className="flex gap-2.5">
        <StatTile label="To" value={centerName(center)} />
        <StatTile label="Team" value={dispatch.team} />
      </div>
      <p className="font-heading text-subtitle font-medium text-muted">Stock was updated. You can follow this dispatch in Dispatch &amp; Tracking.</p>
    </MayorModal>
  );
}

/* ------------------------------------------------------------------ Request restock (297:3254) */

export interface RestockRequest {
  code: string;
  supplier: string;
  neededBy: string;
  lines: { name: string; amount: string }[];
}

function defaultNeededBy(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(8, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T08:00`;
}

export function RequestRestockModal({
  rows,
  onClose,
  onSend,
}: {
  rows: readonly Shortfall[];
  onClose: () => void;
  onSend: (request: Omit<RestockRequest, 'code'>) => void;
}) {
  const lacking = rows.filter((row) => row.level !== 'in-stock');
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set(lacking.map((row) => String(row.id ?? row.sku))));
  const [supplier, setSupplier] = useState(RESTOCK_SUPPLIERS[0]);
  const [neededBy, setNeededBy] = useState(defaultNeededBy);
  const chosen = lacking.filter((row) => picked.has(String(row.id ?? row.sku)));

  const toggle = (key: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <MayorModal
      title="Request restock"
      subtitle="Ask a supplier to replenish items that are short"
      width="wide"
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PillButton
            disabled={chosen.length === 0}
            onClick={() =>
              onSend({
                supplier,
                neededBy,
                lines: chosen.map((row) => ({ name: row.name, amount: `${formatNumber(row.needed - row.onHand)} ${row.unit}` })),
              })
            }
          >
            Send request ({chosen.length} item{chosen.length === 1 ? '' : 's'})
          </PillButton>
        </>
      }
    >
      {lacking.length === 0 ? (
        <Note tone="info">Every item covers its 3-day need. Nothing needs restocking right now.</Note>
      ) : (
        <ul className="flex max-h-96 flex-col gap-2 overflow-y-auto">
          {lacking.map((row) => {
            const key = String(row.id ?? row.sku);
            const checked = picked.has(key);
            return (
              <li key={key}>
                <label className="flex cursor-pointer items-center gap-3 rounded-card bg-mayor-tile px-3 py-2.5">
                  <input type="checkbox" checked={checked} onChange={() => toggle(key)} className="size-5 shrink-0 cursor-pointer accent-navy" />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-heading">
                    <span className="truncate text-body font-bold text-navy">{row.name}</span>
                    <span className="text-caption font-medium text-muted">
                      On hand {formatNumber(row.onHand)} / {formatNumber(row.needed)} {row.unit}
                    </span>
                  </span>
                  <StatusPill tone={row.level} />
                  <span className="shrink-0 rounded-[6px] border border-mayor-field-border bg-white px-2.5 py-1.5 font-heading text-label font-semibold text-navy">
                    {formatNumber(row.needed - row.onHand)} {row.unit}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex gap-3">
        <SelectField label="Supplier" value={supplier} onChange={setSupplier} className="flex-1" options={RESTOCK_SUPPLIERS.map((s) => ({ value: s, label: s }))} />
        <InputField label="Needed by" type="datetime-local" value={neededBy} onChange={setNeededBy} className="flex-1" />
      </div>
    </MayorModal>
  );
}

/* ------------------------------------------------------------------ Restock requested (297:3344) */

export function RestockRequestedModal({ request, onClose }: { request: RestockRequest; onClose: () => void }) {
  const count = request.lines.length;
  return (
    <MayorModal
      title="Request sent"
      subtitle={`${request.code} to ${request.supplier}`}
      width="narrow"
      onClose={onClose}
      footer={<PillButton onClick={onClose}>Done</PillButton>}
    >
      <img src={sentIcon} alt="" width={72} height={72} />
      <p className="font-heading text-subtitle font-medium text-muted">
        {count} item{count === 1 ? '' : 's'} requested. You&apos;ll see them in Live Activity when the delivery is received.
      </p>
    </MayorModal>
  );
}

/* ------------------------------------------------------------------ Item details (297:3359) */

function coverageText(row: Shortfall): string {
  return row.onHand > 0 && row.coverage < 1 ? '<1%' : `${row.coverage}%`;
}

function formatExpiration(value: string | null): string {
  if (!value) return 'None';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : formatDate(date);
}

function formatAdded(value: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return ` · Added ${time}, ${formatDate(date)}`;
}

export function ItemDetailsModal({
  row,
  logs,
  inTransit,
  onClose,
  onDispatch,
}: {
  row: Shortfall;
  logs: readonly MovementLog[];
  inTransit: number;
  onClose: () => void;
  onDispatch: () => void;
}) {
  return (
    <MayorModal
      title={row.name}
      subtitle={`${row.sku}${formatAdded(row.createdAt)}`}
      width="wide"
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onClose}>Close</SecondaryButton>
          <PillButton onClick={onDispatch}>Dispatch</PillButton>
        </>
      }
    >
      <div className="flex gap-2">
        <CategoryTag>{row.groupLabel}</CategoryTag>
        <StatusPill tone={row.level} />
      </div>
      <div className="flex gap-2.5">
        <StatTile label="On hand" value={`${formatNumber(row.onHand)} ${row.unit}`} />
        <StatTile label="3-day need" value={`${formatNumber(row.needed)} ${row.unit}`} />
        <StatTile label="Coverage" value={coverageText(row)} valueClass={row.level === 'in-stock' ? 'text-mayor-covered' : 'text-mayor-critical'} />
      </div>
      <div className="flex gap-2.5">
        <StatTile label="Expiration" value={formatExpiration(row.expiration)} />
        <StatTile label="Supplier" value={row.supplier || 'Not set'} />
        <StatTile label="In transit" value={`${formatNumber(inTransit)} ${row.unit}`} />
      </div>
      <h3 className="font-heading text-body font-bold text-mayor-title">Recent movement</h3>
      {logs.length === 0 ? (
        <p className="type-body text-muted">No stock movement recorded for this item yet.</p>
      ) : (
        <ul className="flex flex-col gap-5">
          {logs.map((log) => (
            <li key={log.id} className="flex items-center gap-2.5 rounded-card border border-surface px-3.5 py-2.5">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-heading">
                <span className="text-caption font-medium text-muted">{log.time}</span>
                <span className="truncate text-subtitle font-semibold text-mayor-ink">{log.detail}</span>
              </span>
              <span className={`shrink-0 font-heading text-body font-bold ${log.direction === 'out' ? 'text-mayor-out-ink' : 'text-mayor-in-flow-ink'}`}>
                {log.change}
              </span>
            </li>
          ))}
        </ul>
      )}
    </MayorModal>
  );
}

/* ------------------------------------------------------------------ Dispatch tracking (297:3413) */

export function DispatchTrackingModal({
  dispatch,
  center,
  onClose,
  onRecall,
  onDelivered,
}: {
  dispatch: Dispatch;
  center: EvacuationCenterRelief | undefined;
  onClose: () => void;
  onRecall: () => void;
  onDelivered: () => void;
}) {
  const reached = STAGES.findIndex((stage) => stage.key === dispatch.stage);
  const delivered = dispatch.stage === 'delivered';
  return (
    <MayorModal
      title={`${dispatch.code} · ${dispatch.item} × ${formatNumber(dispatch.quantity)}`}
      subtitle={`Created ${activityTime(dispatch.createdAt).replace(/^Today/, 'today').replace(/^Yesterday/, 'yesterday')} by the Mayor’s office`}
      width="wide"
      onClose={onClose}
      footer={
        delivered ? (
          <PillButton onClick={onClose}>Close</PillButton>
        ) : (
          <>
            <SecondaryButton tone="danger" onClick={onRecall}>
              Recall dispatch
            </SecondaryButton>
            <PillButton onClick={onDelivered}>Mark as delivered</PillButton>
          </>
        )
      }
    >
      <div className="flex items-center gap-2">
        <StatusPill tone={dispatch.stage} />
        <span className={`font-heading text-label font-bold ${dispatch.priority === 'Urgent' ? 'text-mayor-critical' : 'text-muted'}`}>{dispatch.priority}</span>
      </div>
      <div className="flex gap-2.5">
        <StatTile label="Destination" value={centerName(center)} />
        <StatTile label="Team" value={dispatch.team} />
        <StatTile label={delivered ? 'Arrived' : 'ETA'} value={delivered ? (dispatch.stageTimes.delivered ?? dispatch.eta) : dispatch.eta} />
      </div>
      <h3 className="font-heading text-body font-bold text-mayor-title">Timeline</h3>
      <ol className="flex flex-col">
        {STAGES.map((stage, index) => {
          const last = index === STAGES.length - 1;
          const done = index < reached || (index === reached && delivered);
          const current = index === reached && !delivered;
          const rail = last ? (done ? null : railPending) : done ? railDone : current ? railCurrent : null;
          const time = dispatch.stageTimes[stage.key];
          const detail =
            stage.key === 'delivered' && !time
              ? `Expected ${dispatch.eta} · ${center?.site ?? 'evacuation center'}`
              : stage.key === 'delivered'
                ? `${time} · ${center?.site ?? STAGE_DETAIL.delivered}`
                : time
                  ? `${time} · ${STAGE_DETAIL[stage.key]}`
                  : 'Waiting';
          return (
            <li key={stage.key} className="flex items-start gap-3.5">
              {rail ? (
                <img src={rail} alt="" width={18} height={last ? 18 : 52} className="shrink-0" />
              ) : (
                // Reached last step, or a step not reached yet between others: draw the same rail in CSS.
                <span aria-hidden className={`relative flex w-4.5 shrink-0 justify-center ${last ? 'h-4.5' : 'h-13'}`}>
                  <span className={`absolute top-0 size-4.5 rounded-full border-2 ${done ? 'border-success bg-success' : 'border-mayor-field-border bg-white'}`} />
                  {!last && <span className="absolute top-4.5 h-8.5 w-0.75 bg-surface" />}
                </span>
              )}
              <span className="flex flex-col gap-0.5 font-heading">
                <span className={`text-body font-bold ${index <= reached ? 'text-navy' : 'text-mayor-pending'}`}>{stage.label}</span>
                <span className="text-label font-medium text-muted">{detail}</span>
              </span>
            </li>
          );
        })}
      </ol>
      {!delivered && center && (
        <Note tone="info">
          The receiving officer at {center.site} will confirm {formatNumber(dispatch.quantity)} {dispatch.unit} for {formatNumber(center.registered)} registered
          evacuees.
        </Note>
      )}
    </MayorModal>
  );
}

/* ------------------------------------------------------------------ Evacuation center (297:3471) */

export function EvacuationCenterModal({
  center,
  inTransit,
  onClose,
  onSend,
}: {
  center: EvacuationCenterRelief;
  inTransit: readonly Dispatch[];
  onClose: () => void;
  onSend: () => void;
}) {
  const percent = center.registered > 0 ? Math.round((center.served / center.registered) * 100) : 0;
  const waiting = center.registered - center.served;
  return (
    <MayorModal
      title={center.barangay}
      subtitle={`${center.site} · ${formatNumber(center.registered)} registered evacuees`}
      width="wide"
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onClose}>Close</SecondaryButton>
          <PillButton onClick={onSend}>Send supplies</PillButton>
        </>
      }
    >
      <p className="flex items-baseline gap-2">
        <span className="font-heading text-[44px] leading-none font-bold text-navy tabular-nums">{formatNumber(center.served)}</span>
        <span className="font-heading text-body font-semibold text-muted">
          of {formatNumber(center.registered)} received relief goods ({percent}%)
        </span>
      </p>
      <ProgressBar percent={percent} fill={servedFill(center.served, center.registered)} height="h-3" label="Evacuees served" />
      <div className="flex gap-2.5">
        <StatTile label="Families" value={formatNumber(center.families)} />
        <StatTile label="Seniors" value={formatNumber(center.seniors)} />
        <StatTile label="PWD" value={formatNumber(center.pwd)} />
        <StatTile label="Pregnant" value={formatNumber(center.pregnant)} />
      </div>
      <h3 className="font-heading text-body font-bold text-mayor-title">Supplies received</h3>
      {center.received.length === 0 && inTransit.length === 0 ? (
        <p className="type-body text-muted">No supplies have been sent here yet.</p>
      ) : (
        <ul className="flex flex-col gap-5">
          {center.received.map((supply) => (
            <li key={`${supply.item}-${supply.amount}`} className="flex items-center gap-2.5 rounded-card bg-mayor-tile px-3.5 py-2.5">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-heading">
                <span className="truncate text-subtitle font-bold text-navy">{supply.item}</span>
                <span className="text-caption font-medium text-muted">{supply.amount}</span>
              </span>
              <StatusPill tone="delivered" />
            </li>
          ))}
          {inTransit.map((dispatch) => (
            <li key={dispatch.code} className="flex items-center gap-2.5 rounded-card bg-mayor-tile px-3.5 py-2.5">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-heading">
                <span className="truncate text-subtitle font-bold text-navy">{dispatch.item}</span>
                <span className="text-caption font-medium text-muted">
                  {formatNumber(dispatch.quantity)} {dispatch.unit}
                </span>
              </span>
              <StatusPill tone={dispatch.stage} />
            </li>
          ))}
        </ul>
      )}
      {waiting > 0 && (
        <Note>
          {formatNumber(waiting)} evacuees have not received relief yet. Next distribution: {center.nextDistribution}.
        </Note>
      )}
    </MayorModal>
  );
}

/* ------------------------------------------------------------------ Confirm recall (297:3525) */

export function ConfirmRecallModal({
  dispatch,
  center,
  busy,
  error,
  onClose,
  onKeep,
  onRecall,
}: {
  dispatch: Dispatch;
  center: EvacuationCenterRelief | undefined;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onKeep: () => void;
  onRecall: () => void;
}) {
  const waiting = center ? center.registered - center.served : 0;
  return (
    <MayorModal
      title={`Recall ${dispatch.code}?`}
      subtitle={`The truck will return and ${formatNumber(dispatch.quantity)} ${dispatch.unit} go back to stock.`}
      width="confirm"
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onKeep}>Keep dispatch</SecondaryButton>
          <PillButton tone="danger" disabled={busy} onClick={onRecall}>
            {busy ? 'Recalling…' : 'Recall'}
          </PillButton>
        </>
      }
    >
      {center && waiting > 0 && (
        <Note tone="red">
          {center.barangay} still has {formatNumber(waiting)} evacuees waiting for relief.
        </Note>
      )}
      {error && <Note tone="red">{error}</Note>}
    </MayorModal>
  );
}
