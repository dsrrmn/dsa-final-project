import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  formatResponderNote,
  mapIncidentDtoToDetail,
  mapIncidentDtoToTicket,
  matchesAdminReportFilters,
  RESPONSE_UNIT_OPTIONS,
  REVIEW_STATUS_LABELS,
  toBackendReviewStatus,
} from '../../../data/admin/incidentReports';
import { PageHeader } from '../../../components/PageHeader';
import { REPORT_PARAM } from '../../../routes';
import {
  buildApiAssetUrl,
  getIncidentByIdentifier,
  getIncidentMetadata,
  listIncidents,
  subscribeToIncidentChanges,
  updateIncidentStatus,
} from '../../../services/api';
import type { IncidentResponseDto } from '../../incident-report/types';
import { TicketCard } from '../../incident-report/track/TicketCard';
import { ReportFilterBar, type ReportFilters } from './components/ReportFilterBar';
import { ReportReviewModal } from './components/ReportReviewModal';
import type { ReviewDecisionValues } from './components/ReviewDecisionFooter';
import { ViewReportButton } from './components/ViewReportButton';

const NO_FILTERS: ReportFilters = { search: '', status: 'all', priority: 'all', date: 'all' };

/**
 * Admin Incident Report (Figma 2263:14302), live-connected to /api/incidents?view=admin:
 * filter bar over live ticket cards, with View Report opening ReportReviewModal to edit
 * decision/status, Assigned Response Unit, Officer In-Charge, and Remarks and persist them on Finish.
 */
export function AdminIncidentReportPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [reports, setReports] = useState<IncidentResponseDto[]>([]);
  const [responseUnits, setResponseUnits] = useState<readonly string[]>(RESPONSE_UNIT_OPTIONS);
  const [selectedReport, setSelectedReport] = useState<IncidentResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const openId = searchParams.get(REPORT_PARAM);

  const loadReports = useCallback(async () => {
    try {
      const data = await listIncidents({ view: 'admin' });
      setReports(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load incident reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadReports();
    }, 0);
    void getIncidentMetadata()
      .then((meta) => {
        if (meta.responseUnits && meta.responseUnits.length > 0) {
          setResponseUnits(meta.responseUnits);
        }
      })
      .catch(() => {
        // Keep fallback response unit options if metadata request fails
      });
    const unsubscribe = subscribeToIncidentChanges(() => {
      void loadReports();
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [loadReports]);

  useEffect(() => {
    if (!openId) {
      return;
    }
    const matched = reports.find((item) => item.referenceNumber.toLowerCase() === openId.toLowerCase());
    if (matched) {
      return;
    }
    let active = true;
    void (async () => {
      try {
        const fetched = await getIncidentByIdentifier(openId, 'admin');
        if (active) setSelectedReport(fetched);
      } catch {
        // Ignore if ticket doesn't exist
      }
    })();
    return () => {
      active = false;
    };
  }, [openId, reports]);

  const activeModalReport = openId
    ? reports.find((item) => item.referenceNumber.toLowerCase() === openId.toLowerCase()) ??
      (selectedReport?.referenceNumber.toLowerCase() === openId.toLowerCase() ? selectedReport : null)
    : null;

  const shown = reports.filter((item) => matchesAdminReportFilters(item, filters));
  const open = (id: string) => {
    setSaveError(null);
    setSearchParams({ [REPORT_PARAM]: id });
  };
  const close = () => {
    setSaveError(null);
    setSearchParams({}, { replace: true });
  };

  const handleFinishReview = async (values: ReviewDecisionValues) => {
    if (!activeModalReport || saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      const backendStatus = toBackendReviewStatus(values.decision);
      const unit = values.responseUnit.trim();
      const officer = (values.officerInCharge || values.responderName).trim();
      const remarks = values.remarks.trim();
      const responder = formatResponderNote(values.responderName || officer, values.responderContact);
      // "On Hold" and "Escalated" both save as VERIFIED; the label in the note tells them apart.
      const noteParts = [`Status set to ${REVIEW_STATUS_LABELS[values.decision]}`];
      if (unit) noteParts.push(`Assigned: ${unit}`);
      if (officer) noteParts.push(`In-Charge: ${officer}`);
      if (remarks) noteParts.push(remarks);

      const updated = await updateIncidentStatus(activeModalReport.referenceNumber, {
        status: backendStatus,
        assignedResponseUnit: unit,
        assignedOfficerName: officer || undefined,
        dispatchUpdate: remarks,
        adminNotes: responder,
        note: noteParts.join(' — '),
        actor: officer || 'Barangay Action Center',
        linkWeather: true,
      });

      setReports((prev) =>
        prev.some((item) => item.referenceNumber === updated.referenceNumber)
          ? prev.map((item) => (item.referenceNumber === updated.referenceNumber ? updated : item))
          : [updated, ...prev],
      );
      setSelectedReport(updated);
      close();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save review changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <PageHeader
      title="INCIDENT REPORT"
      subtitle="Official community reporting portal for hazards, emergencies, and rapid barangay response — Barangay 1, Bacacay BDRRMC."
    />
    <section aria-labelledby="admin-tickets-title" className="page-canvas">
      <header className="flex items-end justify-between">
        <div className="flex flex-col gap-1">
          <h2 id="admin-tickets-title" className="type-page-title">
            Active &amp; Recent Incident Tickets
          </h2>
          <p className="text-body leading-normal text-ticket-ink">Live dispatch updates from Barangay 1 Action Center</p>
        </div>
        <p className="flex h-8.5 items-center rounded-pill bg-showing px-4.5 text-body font-medium text-ticket-ink tabular-nums">
          Showing {shown.length} of {reports.length} reports
        </p>
      </header>
      <ReportFilterBar filters={filters} onChange={setFilters} />
      <div className="mt-4.75 flex flex-col gap-7.25">
        {loading && shown.length === 0 ? (
          <p className="rounded-search bg-card py-10 text-center text-body text-ticket-ink shadow-raised">
            Loading incident reports...
          </p>
        ) : error ? (
          <p role="alert" className="rounded-search bg-card py-10 text-center text-body text-exit shadow-raised">
            {error}
          </p>
        ) : (
          <>
            {shown.map((item) => {
              const ticket = mapIncidentDtoToTicket(item);
              return (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  action={<ViewReportButton onClick={() => open(ticket.id)} />}
                />
              );
            })}
            {shown.length === 0 && (
              <p className="rounded-search bg-card py-10 text-center text-body text-ticket-ink shadow-raised">
                {reports.length === 0 ? 'No incident reports have been submitted yet.' : 'No reports match these filters.'}
              </p>
            )}
          </>
        )}
      </div>
      {activeModalReport && (
        <ReportReviewModal
          ticket={mapIncidentDtoToTicket(activeModalReport)}
          detail={mapIncidentDtoToDetail(activeModalReport, buildApiAssetUrl)}
          responseUnitOptions={responseUnits}
          saving={saving}
          saveError={saveError}
          onFinish={handleFinishReview}
          onClose={close}
        />
      )}
    </section>
    </>
  );
}
