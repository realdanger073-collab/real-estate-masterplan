type Query = { plot?: number; block?: number; budget?: number; rateBelow?: number; minArea?: number; maxArea?: number; sort?: "largest" | "cheapest"; available?: boolean; unsupported: boolean };

export function normalizePlotSearch(text: string) {
  return text.trim().toLowerCase().replace(/ـ|[\u064b-\u065f]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16))
    .replace(/٫/g, ".").replace(/٬|,(?=\d{3}(?:\D|$))/g, "");
}

export function parseDohaSearch(text: string): Query {
  let rest = normalizePlotSearch(text.slice(0, 160));
  const query: Query = { unsupported: false };
  const take = (pattern: RegExp) => {
    const match = rest.match(pattern);
    if (match) rest = rest.replace(pattern, " ");
    return match;
  };
  const plot = take(/(?:رقم\s+القطعة|قطعه?\s+رقم|قطعة(?:\s+رقم)?|plot(?:\s+(?:no\.?|number))?)\s*#?\s*(\d+)/);
  if (plot) query.plot = Number(plot[1]);
  const block = take(/(?:بلوك|بلك|block)\s*(?:رقم\s*)?(\d+)/);
  if (block) query.block = Number(block[1]);
  const area = take(/(?:مساحه?\s*|مساحة\s*|area\s*)?(?:من|بين|between|from)\s*(\d+(?:\.\d+)?)\s*(?:الى|و|to|and|-)\s*(\d+(?:\.\d+)?)\s*(?:متر(?:\s*مربع)?|م²|m²|sqm)?/);
  if (area) { query.minArea = Number(area[1]); query.maxArea = Number(area[2]); }
  const rate = take(/(?:سعر\s+المتر|price\s+per\s+(?:sq\.?\s*m|m²|meter|metre))\s*(?:اقل\s+من|تحت|under|below|less than)\s*(\d+(?:\.\d+)?)/);
  if (rate) query.rateBelow = Number(rate[1]);
  const budget = take(/(?:بحدود|ميزانية|budget|under|حتى|اقل\s+من)\s*(?:(مليونين|مليونان)|(\d+(?:\.\d+)?)\s*(مليون|million|الف|thousand)?)/);
  if (budget) query.budget = budget[1] ? 2_000_000 : Number(budget[2]) * (["مليون", "million"].includes(budget[3]) ? 1_000_000 : ["الف", "thousand"].includes(budget[3]) ? 1_000 : 1);
  if (take(/اكبر|largest/)) query.sort = "largest";
  if (take(/ارخص|الاقل سعرا|cheapest/)) query.sort = "cheapest";
  if (take(/متاح(?:ة)?|available/)) query.available = true;
  const bare = rest.trim().match(/^\d+$/);
  if (bare && Object.keys(query).length === 1) { query.plot = Number(bare[0]); rest = ""; }
  rest = rest.replace(/ابغى|ابي|اريد|ابغا|ادور|أرض|ارض|اراضي|قطعة|ريال(?:\s+سعودي)?|land|plots?|sar|show me|i want|find|for|and/g, "").replace(/[\s.,،:؛?؟#]/g, "");
  query.unsupported = Boolean(rest) || (Boolean(text.trim()) && Object.keys(query).length === 1)
    || (query.minArea !== undefined && query.maxArea !== undefined && query.minArea > query.maxArea);
  return query;
}
