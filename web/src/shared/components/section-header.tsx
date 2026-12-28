interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  id?: string;
}

export function SectionHeader({ eyebrow, title, description, id }: SectionHeaderProps) {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-text)] uppercase">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
      >
        {title}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">{description}</p>
    </div>
  );
}
