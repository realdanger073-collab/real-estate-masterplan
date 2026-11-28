export function DemoBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-brass/60 bg-brass/10 px-2.5 py-0.5 text-xs font-medium text-ink">
      {label}
    </span>
  );
}
