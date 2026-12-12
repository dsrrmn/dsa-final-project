import { PageHeader } from '../../../components/PageHeader';
import { SearchInput } from '../../../components/SearchInput';

interface HotlinesHeaderProps {
  query: string;
  onSearch: (query: string) => void;
}

/** Page header band with the title and the hotline search, like every other page under the top nav. */
export function HotlinesHeader({ query, onSearch }: HotlinesHeaderProps) {
  return (
    <PageHeader
      title="EMERGENCY HOTLINES"
      subtitle="Get help, stay informed and reach the right agency for Barangay 1, Bacacay."
      aside={<SearchInput placeholder="Search for hotlines..." label="Search hotlines" value={query} onSearch={onSearch} />}
    />
  );
}
