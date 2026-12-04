/** Shared project scope validation. Database and authorization checks remain mandatory. */
export function requireProjectId(value: unknown): string {
  if (typeof value !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw new Error("A valid project ID is required");
  }
  return value.toLowerCase();
}

export function scopedPlotKey(projectId: unknown, block: string, plot: string): string {
  const id = requireProjectId(projectId);
  if (!block.trim() || !plot.trim()) throw new Error("Block and plot numbers are required");
  return JSON.stringify([id, block.trim(), plot.trim()]);
}

export function assertProjectScope(expected: unknown, actual: unknown): void {
  if (requireProjectId(expected) !== requireProjectId(actual)) {
    throw new Error("Project scope mismatch");
  }
}
