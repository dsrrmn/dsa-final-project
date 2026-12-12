import { PageHeader } from '../../../../components/PageHeader';

/** Page header of the Inventory Overview tab: title, greeting and what the page shows. */
export function OverviewHeader({ greetName = 'Admin' }: { greetName?: string }) {
  return <PageHeader title="INVENTORY OVERVIEW" subtitle={`Good day, ${greetName}! Here is the status of the relief supplies of Barangay 1, Bacacay.`} />;
}
