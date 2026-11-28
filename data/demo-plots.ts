/**
 * PRESENTATION DEMO DATA ONLY.
 * These generated plots are visual placeholders for a company presentation.
 * They are NOT surveyed boundaries, official parcel numbers, prices, or inventory.
 */
export type PlotStatus = "available" | "reserved" | "sold";

export interface Plot {
  id: string;
  label: string;
  block: string;
  status: PlotStatus;
  areaM2: number;
  price: number | null;
  shape: { x: number; y: number; w: number; h: number };
  isDemo: true;
}

export const MAP_VIEWBOX = { width: 1000, height: 750 } as const;

const statusPattern: PlotStatus[] = [
  "available", "available", "available", "reserved", "available", "sold", "available", "available",
  "available", "reserved", "available", "available", "sold", "available", "available", "available",
  "available", "available", "reserved", "available", "available", "sold", "available", "available",
  "reserved", "available", "available", "available", "sold", "available", "available", "reserved",
  "available", "available", "sold", "available", "available", "reserved", "available", "available",
];

const areas = [420, 450, 480, 500, 520, 550, 575, 600];

export const plots: Plot[] = Array.from({ length: 40 }, (_, index) => {
  const row = Math.floor(index / 8);
  const column = index % 8;
  const width = 98 + ((index * 7) % 13);
  const height = 57 + ((index * 5) % 9);
  return {
    id: `DEMO-PLOT-${index + 1}`,
    label: String(201 + index),
    block: String.fromCharCode(65 + Math.floor(index / 10)),
    status: statusPattern[index],
    areaM2: areas[(index * 3) % areas.length],
    price: null,
    shape: {
      x: 76 + column * 108 + (row % 2) * 5,
      y: 128 + row * 75 + (column % 3) * 2,
      w: width,
      h: height,
    },
    isDemo: true as const,
  };
});

export const countByStatus = (list: Plot[]): Record<PlotStatus, number> => ({
  available: list.filter((p) => p.status === "available").length,
  reserved: list.filter((p) => p.status === "reserved").length,
  sold: list.filter((p) => p.status === "sold").length,
});
