import source from "@/data/doha-residential-plan.json";
import reported from "@/docs/data/doha-hills-preliminary-pricing.json";

export const residentialPlots = source.map((plot) => ({
  ...plot, areaHundredths: Math.round(plot.area * 100),
  priceHalalas: Math.round(plot.area * 100) * plot.rate,
}));
export type DohaPlot = (typeof residentialPlots)[number];
export const tierColors = ["#CDAF73", "#B2C58F", "#8BB695", "#347359"];
export const reportedBlocks = [6967.20, 8983.37, 5057.82, 5167.28, 5923.59, 5820, 5999.55, 10775.10];

export function residentialTotals(plots: typeof residentialPlots) {
  return plots.reduce((totals, plot) => ({
    area: totals.area + plot.areaHundredths, price: totals.price + plot.priceHalalas,
  }), { area: 0, price: 0 });
}

export const calculated = residentialTotals(residentialPlots);
export const reportedTotals = reported.reported_summary;
