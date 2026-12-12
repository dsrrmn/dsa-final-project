import { useState } from 'react';
import { describeApiError } from '../../../../services/api';
import { downloadInventoryExcel } from '../../../../services/inventoryApi';
import { useToast } from './toastContext';

/** Export Excel with feedback: "Preparing..." while it downloads, then done or a plain error. */
export function useExcelExport(): { exporting: boolean; exportExcel: () => void } {
  const toast = useToast();
  const [exporting, setExporting] = useState(false);

  const exportExcel = () => {
    if (exporting) return;
    setExporting(true);
    toast('Preparing the Excel file...', { tone: 'info' });
    downloadInventoryExcel()
      .then(() => toast('Excel file downloaded'))
      .catch((err: unknown) => toast(describeApiError(err), { tone: 'error' }))
      .finally(() => setExporting(false));
  };

  return { exporting, exportExcel };
}
