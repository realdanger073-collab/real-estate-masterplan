import { DurableObject } from "cloudflare:workers";
import { landingGroups } from "./preview-landing-metrics.mjs";
const dayMs=86400000, offset=10800000, retention=30;
function riyadhDay(){return Math.floor((Date.now()+offset)/dayMs);}
export class PreviewLandingCounter extends DurableObject {
 constructor(ctx,env){
  super(ctx,env);
  ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS counts(day INTEGER NOT NULL, route TEXT NOT NULL, outcome TEXT NOT NULL, hits INTEGER NOT NULL, PRIMARY KEY(day,route,outcome))");
 }
 async record(route,outcome){
  if(!landingGroups.includes(route)||!["ok","error","other"].includes(outcome))throw new Error("Invalid aggregate");
  const day=riyadhDay();
  this.ctx.storage.sql.exec("INSERT INTO counts VALUES(?,?,?,1) ON CONFLICT(day,route,outcome) DO UPDATE SET hits=hits+1",day,route,outcome);
  if(await this.ctx.storage.getAlarm()===null)await this.ctx.storage.setAlarm((day+1)*dayMs-offset);
 }
 summary(days=7){
  const window=Number.isInteger(days)&&days>=1&&days<=retention?days:7;
  return this.ctx.storage.sql.exec("SELECT day,route,outcome,hits FROM counts WHERE day>=? ORDER BY day DESC,route,outcome",riyadhDay()-window+1).toArray();
 }
 async alarm(){
  const day=riyadhDay();
  this.ctx.storage.sql.exec("DELETE FROM counts WHERE day<?",day-retention+1);
  if(this.ctx.storage.sql.exec("SELECT 1 FROM counts LIMIT 1").toArray().length)await this.ctx.storage.setAlarm((day+1)*dayMs-offset);
 }
}
