interface SectionHeadingProps {
  children: string;
}

/** Title with the short blue bar on its left ("Police Hotlines"). */
export function SectionHeading({ children }: SectionHeadingProps) {
  return (
    <h2 className="flex items-center gap-2 type-card-title text-navy">
      <span aria-hidden className="h-4 w-1.75 rounded-full bg-primary" />
      {children}
    </h2>
  );
}
