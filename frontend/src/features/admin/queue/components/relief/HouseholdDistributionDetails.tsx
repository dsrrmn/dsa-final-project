import { useState } from 'react';
import { Modal } from '../../../../../components/Modal';
import { VULNERABILITY_DOCUMENTS, type HouseholdRequest, type Vulnerability } from '../../../../../data/admin/queue';
import { shortDate } from '../../../../../services/adminQueue';
import { DocumentsPopup } from '../DocumentsPopup';
import { ModalHeader } from './ModalHeader';
import { ClaimStatusBadge, PriorityBadge } from './ReliefBadges';

const TITLE_ID = 'rq-household-title';

const VULNERABILITY: Record<Vulnerability, { label: string; className: string }> = {
  senior: { label: 'Senior Citizen', className: 'border-rq-senior-border bg-rq-mid text-rq-mid-ink' },
  pwd: { label: 'PWD', className: 'border-rq-pwd-border bg-rq-high text-rq-high-ink' },
  'single-parent': { label: 'Solo Parent', className: 'border-rq-low-border bg-rq-low text-rq-low-ink' },
  pregnant: { label: 'Pregnant / Lactating', className: 'border-rq-claimed-border bg-rq-claimed text-rq-claimed-ink' },
  children: { label: 'Children', className: 'border-rq-senior-border bg-rq-mid text-rq-mid-ink' },
};

interface HouseholdDistributionDetailsProps {
  request: HouseholdRequest;
  busy: boolean;
  onMarkClaimed: () => void;
  onClose: () => void;
}

/** Surname, first and middle name from the form, or split from the full name for older requests. */
function nameParts(r: HouseholdRequest) {
  if (r.firstName || r.lastName) return { surname: r.lastName || '—', first: r.firstName || '—', middle: r.middleInitial || '—' };
  const words = r.representative.trim().split(/\s+/);
  if (words.length < 2) return { surname: r.representative || '—', first: '—', middle: '—' };
  return { surname: words[words.length - 1], first: words.slice(0, -1).join(' '), middle: '—' };
}

/**
 * Household Distribution Details (Figma 2284:11373), opened from View Details: queue chip, reference,
 * batch and date, headcount and claim status; head of household information; household members;
 * the assigned relief package and priority; and Mark as Claimed (2315:10087).
 */
export function HouseholdDistributionDetails({ request: r, busy, onMarkClaimed, onClose }: HouseholdDistributionDetailsProps) {
  const [documentsOpen, setDocumentsOpen] = useState(false);
  const name = nameParts(r);
  const age = r.age != null ? `${r.age} yrs old` : null;
  const headcount = r.householdSize ?? null;
  const members = headcount != null ? Math.max(0, headcount - 1) : null;
  const documents = r.documents ?? r.vulnerabilities.flatMap((v) => VULNERABILITY_DOCUMENTS[v] ?? []);
  const batchDate = [r.batchNumber != null ? `Batch ${r.batchNumber}` : null, r.scheduleIso ? shortDate(r.scheduleIso).replace('.', '') : null].filter(
    Boolean,
  ) as string[];

  const fieldLabel = 'font-heading text-caption font-medium text-rq-faint';
  const fieldValue = 'font-heading text-button font-medium text-black';
  const box = 'rounded-[10px] border border-rq-rule';

  return (
    <>
      <Modal onClose={onClose} labelledBy={TITLE_ID} contained closeOnBackdrop tinted>
        {(close) => (
          <section className="flex max-h-[calc(100dvh-4rem)] w-183.75 flex-col rounded-[21px] bg-white shadow-raised">
            <ModalHeader id={TITLE_ID} title="Household Distribution Details" subtitle="Registered Head of Household & Family Members Profile" onClose={close} />

            <div className="flex flex-col gap-3.25 overflow-y-auto px-7.75 pt-5 pb-6">
              <div className={`flex items-center gap-3 bg-rq-panel py-4 pr-5 pl-6.25 ${box}`}>
                <span className="rounded-[7px] bg-navy px-2.5 py-2 font-heading text-body font-bold text-white">{r.queueNo}</span>
                <div className="min-w-0 grow">
                  <p className="font-heading text-card-title font-bold text-black tabular-nums">{r.referenceNo}</p>
                  <p className="font-heading text-caption text-black">
                    {batchDate.map((part, i) => (
                      <span key={part}>
                        {i > 0 && <span aria-hidden className="mx-1.5 text-rq-faint">•</span>}
                        {part}
                      </span>
                    ))}
                  </p>
                </div>
                {headcount != null && (
                  <span className="rounded-xl border border-rq-low-border bg-rq-low px-2.5 py-0.5 font-body text-button font-semibold text-navy">
                    Total Headcount: {headcount}
                  </span>
                )}
                <ClaimStatusBadge status={r.status} size="sm" />
              </div>

              <div className={`overflow-hidden ${box}`}>
                <div className="flex items-center justify-between border-b border-rq-rule bg-rq-panel px-5 py-3">
                  <h3 className="font-heading text-card-title font-bold text-navy uppercase">Head of Household Information</h3>
                  {age && <span className={fieldValue}>{age}</span>}
                </div>
                <dl className="grid grid-cols-[13.125rem_15.25rem_1fr]">
                  {[
                    ['Surname', name.surname],
                    ['First Name', name.first],
                    ['Middle Name', name.middle],
                  ].map(([label, value], i) => (
                    <div key={label} className={`px-4 pt-3 pb-4 ${i < 2 ? 'border-r border-rq-rule' : ''}`}>
                      <dt className={fieldLabel}>{label}</dt>
                      <dd className={fieldValue}>{value}</dd>
                    </div>
                  ))}
                  {[
                    ['Birthday & Age', age ?? 'Not provided'],
                    ['Address (Purok)', r.address],
                    ['Contact Number', r.contact],
                  ].map(([label, value], i) => (
                    <div key={label} className={`border-t border-rq-rule px-4 pt-3 pb-4 ${i < 2 ? 'border-r' : ''}`}>
                      <dt className={fieldLabel}>{label}</dt>
                      <dd className={fieldValue}>{value}</dd>
                    </div>
                  ))}
                  <div className="col-span-3 border-t border-rq-rule px-4 pt-3 pb-4">
                    <dt className={fieldLabel}>Vulnerabilities</dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-1">
                      {r.vulnerabilities.length === 0 ? (
                        <span className="rounded-[14px] border border-rq-low-border bg-rq-low px-3 py-1 font-body text-caption font-bold text-rq-low-ink">None</span>
                      ) : (
                        r.vulnerabilities.map((v) => (
                          <span key={v} className={`rounded-[14px] border px-3 py-1 font-body text-caption font-bold ${VULNERABILITY[v].className}`}>
                            {VULNERABILITY[v].label}
                          </span>
                        ))
                      )}
                      {documents.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setDocumentsOpen(true)}
                          className="ml-auto cursor-pointer font-body text-caption font-bold text-primary hover:underline"
                        >
                          View uploaded IDs ({documents.length})
                        </button>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className={`px-2.75 pt-4 pb-3 ${box}`}>
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-heading text-card-title font-bold text-navy uppercase">Household Members Information</h3>
                  {members != null && (
                    <span className="font-heading text-caption font-bold text-rq-member-muted">
                      {members} Member(s) - {headcount} Total Headcount
                    </span>
                  )}
                </div>
                <p className="mt-2.5 rounded-[14px] border border-rq-member-border bg-rq-panel px-5 py-4 font-body text-button font-medium text-rq-member-muted">
                  {members === 0
                    ? 'The head of household is the only member.'
                    : `The request form records the household size${members != null ? ` (${headcount})` : ''} but not each member's name and birthday yet.`}
                </p>
              </div>

              <div className={`flex items-center justify-between bg-rq-panel py-4 pr-7.5 pl-5.25 ${box}`}>
                <div>
                  <p className="font-heading text-caption font-medium text-rq-package-label">Assigned Relief Package</p>
                  <p className="font-heading text-button font-bold text-black">{r.packageName ?? 'No bundle chosen yet'}</p>
                  {r.packageContents && <p className="mt-1 font-heading text-caption text-rq-package-note">Includes: {r.packageContents}</p>}
                </div>
                <div className="flex flex-col items-center gap-1">
                  <p className="font-heading text-caption font-medium text-rq-package-label">Priority Level</p>
                  <PriorityBadge priority={r.priority} size="sm" />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onMarkClaimed}
                  disabled={r.status === 'claimed' || busy}
                  className="h-8.75 cursor-pointer rounded-[10px] bg-navy px-4.75 font-body text-button font-normal text-white transition-colors hover:bg-rq-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {r.status === 'claimed' ? 'Already Claimed' : busy ? 'Saving…' : 'Mark as Claimed'}
                </button>
              </div>
            </div>
          </section>
        )}
      </Modal>
      {documentsOpen && <DocumentsPopup documents={documents} onClose={() => setDocumentsOpen(false)} />}
    </>
  );
}
