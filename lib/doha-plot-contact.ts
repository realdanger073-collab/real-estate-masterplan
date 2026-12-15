import { primarySalesPhone, salesWhatsAppUrl } from "./sales-contacts";

const frontagePlots = new Set([1, 27, 29, 31, 33, 35, 37, 55]);

export function dohaBuildingSystem(plot: number | string, locale: "ar" | "en") {
  const number = Number(plot);
  if (!Number.isInteger(number) || number < 1 || number > 71) return null;
  const floors = frontagePlots.has(number) ? 6 : 4;
  return locale === "ar" ? `${floors === 6 ? "٦" : "٤"} أدوار وملحق` : `${floors} floors and an annex`;
}

export function dohaPlotWhatsApp(numbers: readonly number[], locale: "ar" | "en") {
  const list = numbers.join(locale === "ar" ? "، " : ", ");
  const message = locale === "ar"
    ? `السلام عليكم، أرغب بالاستفسار عن ${numbers.length === 1 ? "القطعة رقم" : "القطع رقم"} ${list} في مخطط الدوحة هيلز.`
    : `Hello, I would like to enquire about ${numbers.length === 1 ? "plot" : "plots"} ${list} in Doha Hills.`;
  return salesWhatsAppUrl(primarySalesPhone, message);
}
