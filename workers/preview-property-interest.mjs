import { DurableObject } from "cloudflare:workers";

const dayMs = 86_400_000;
const retentionDays = 30;
const idPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export class PreviewPropertyInterest extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS interest (
        day INTEGER NOT NULL,
        plot_id TEXT NOT NULL,
        views INTEGER NOT NULL,
        clicks INTEGER NOT NULL,
        PRIMARY KEY (day, plot_id)
      )
    `);
  }

  async record(plotId, event) {
    if (!idPattern.test(plotId) || !["view", "whatsapp"].includes(event)) throw new Error("Invalid event");
    const day = Math.floor(Date.now() / dayMs);
    if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm((day + 1) * dayMs);
    this.ctx.storage.sql.exec(`
      INSERT INTO interest VALUES (?, ?, ?, ?)
      ON CONFLICT (day, plot_id) DO UPDATE SET views = views + excluded.views, clicks = clicks + excluded.clicks
    `, day, plotId, Number(event === "view"), Number(event === "whatsapp"));
  }

  summary(days = retentionDays) {
    const window = Number.isInteger(days) && days >= 1 && days <= retentionDays ? days : retentionDays;
    const start = Math.floor(Date.now() / dayMs) - window + 1;
    return this.ctx.storage.sql.exec(`
      SELECT plot_id, SUM(views) AS views, SUM(clicks) AS clicks
      FROM interest WHERE day >= ? GROUP BY plot_id
      ORDER BY clicks DESC, views DESC, plot_id LIMIT 1000
    `, start).toArray();
  }

  async alarm() {
    const day = Math.floor(Date.now() / dayMs);
    this.ctx.storage.sql.exec("DELETE FROM interest WHERE day < ?", day - retentionDays + 1);
    if (this.ctx.storage.sql.exec("SELECT 1 FROM interest LIMIT 1").toArray().length) {
      await this.ctx.storage.setAlarm((day + 1) * dayMs);
    }
  }
}
