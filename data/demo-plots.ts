/**
 * DEMO DATA ONLY.
 * Every plot below is a placeholder used to show how the masterplan works.
 * Plot numbers, areas, statuses and the schematic layout are NOT real.
 * Prices are intentionally left empty (null) until real figures are provided.
 *
 * To go live: replace this file with the real plot list (see README, "Replacing demo data").
 */

export type PlotStatus = "available" | "reserved" | "sold";

export interface Plot {
  id: string;
  /** Short label drawn on the map, e.g. "A1" */
  label: string;
  block: string;
  status: PlotStatus;
  /** Square metres. Demo value. */
  areaM2: number;
  /** null = "price on request". Do not fill with guessed prices. */
  price: number | null;
  /** Schematic rectangle on the 1000 x 640 demo canvas */
  shape: { x: number; y: number; w: number; h: number };
  isDemo: true;
}

export const MAP_VIEWBOX = { width: 1000, height: 640 } as const;

const BLOCK_ORIGINS: Record<string, { x: number; y: number }> = {
  A: { x: 60, y: 70 },
  B: { x: 530, y: 70 },
  C: { x: 60, y: 350 },
  D: { x: 530, y: 350 },
};

const PLOT_W = 130;
const PLOT_H = 100;
const GAP = 10;

// Arbitrary demo statuses, 6 per block.
const DEMO_STATUSES: PlotStatus[][] = [
  ["available", "available", "reserved", "sold", "available", "sold"],
  ["sold", "available", "available", "reserved", "reserved", "available"],
  ["available", "sold", "sold", "available", "available", "reserved"],
  ["reserved", "available", "available", "available", "sold", "sold"],
];

// Arbitrary demo areas (m²).
const DEMO_AREAS = [400, 450, 500, 550, 600, 650];

export const plots: Plot[] = Object.keys(BLOCK_ORIGINS).flatMap((block, bi) => {
  const origin = BLOCK_ORIGINS[block];
  return Array.from({ length: 6 }, (_, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    return {
      id: `DEMO-${block}${i + 1}`,
      label: `${block}${i + 1}`,
      block,
      status: DEMO_STATUSES[bi][i],
      areaM2: DEMO_AREAS[(i + bi) % DEMO_AREAS.length],
      price: null,
      shape: {
        x: origin.x + col * (PLOT_W + GAP),
        y: origin.y + row * (PLOT_H + GAP),
        w: PLOT_W,
        h: PLOT_H,
      },
      isDemo: true as const,
    };
  });
});

export const countByStatus = (list: Plot[]): Record<PlotStatus, number> => ({
  available: list.filter((p) => p.status === "available").length,
  reserved: list.filter((p) => p.status === "reserved").length,
  sold: list.filter((p) => p.status === "sold").length,
});
