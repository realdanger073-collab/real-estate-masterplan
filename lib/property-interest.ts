import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type Interest = {
  record(id: string, event: "view" | "whatsapp"): Promise<void>;
  summary(days?: number): Promise<Array<{ plot_id: string; views: number; clicks: number }>>;
};
type Binding = { getByName(name: string): Interest };

export function getPreviewInterest() {
  if (process.env.AWAED_RATE_LIMIT_BACKEND !== "durable-object") return null;
  const { env } = getCloudflareContext();
  return (env as { PREVIEW_PROPERTY_INTEREST?: Binding }).PREVIEW_PROPERTY_INTEREST?.getByName("property-interest") ?? null;
}
