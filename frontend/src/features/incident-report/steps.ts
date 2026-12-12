import { ROUTES } from '../../routes';
import type { ProgressStage, ReportStepId } from './types';

/** The intended order: 01 -> 02 -> 03.1 -> 03.2 -> 03.3 -> 03.4 -> Submitted. */
const STEP_ORDER: readonly ReportStepId[] = ['1', '2', '3-1', '3-2', '3-3', '3-4'];

export const isReportStepId = (value: string | undefined): value is ReportStepId =>
  STEP_ORDER.some((step) => step === value);

export const reportStepPath = (step: ReportStepId) => `${ROUTES.incidentReport}/${step}`;

export const progressStageOf = (step: ReportStepId): ProgressStage =>
  step === '1' ? 1 : step === '2' ? 2 : 3;
