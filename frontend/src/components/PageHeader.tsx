interface PageHeaderProps {
  title: string;
  subtitle: string;
}

/** White page header band under the top nav: title plus one-line subtitle (Figma 2066:18632). */
export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <header className="border border-page-rule bg-white py-5 pl-17.75">
      <h1 className="font-heading text-2xl leading-8 font-semibold text-page-title">{title}</h1>
      <p className="text-label leading-5 text-page-subtitle">{subtitle}</p>
    </header>
  );
}
