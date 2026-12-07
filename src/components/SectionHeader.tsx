interface SectionHeaderProps {
  title: string;
  intro: string;
  headingId: string;
  eyebrow?: string;
  as?: 'h1' | 'h2';
  className?: string;
}

export function SectionHeader({
  title,
  intro,
  headingId,
  eyebrow,
  as = 'h2',
  className = '',
}: SectionHeaderProps) {
  const HeadingTag = as;
  const headerClass = className ? `tracks-header ${className}` : 'tracks-header';

  return (
    <header className={headerClass}>
      {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
      <HeadingTag id={headingId} className="tracks-heading">
        {title}
      </HeadingTag>
      <p className="tracks-intro">{intro}</p>
    </header>
  );
}
