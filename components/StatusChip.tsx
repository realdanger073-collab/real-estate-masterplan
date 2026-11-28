import type { PlotStatus } from "@/data/demo-plots";

const colorVar: Record<PlotStatus, string> = {
  available: "var(--color-available)",
  reserved: "var(--color-reserved)",
  sold: "var(--color-sold)",
};

export function StatusChip({ status, label }: { status: PlotStatus; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-medium">
      <span
        aria-hidden="true"
        className="inline-block size-3 rounded-sm"
        style={{ background: colorVar[status] }}
      />
      {label}
    </span>
  );
}
