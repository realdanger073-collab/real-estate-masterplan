import { createServer } from "node:http";
import { createHash, createHmac, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
const dohaReference = JSON.parse(readFileSync(new URL("../../data/doha-residential-plan.json", import.meta.url), "utf8"));

const workspaceSalesId = "8b0a26e8-3f6d-4f02-8c60-f4c32fa8a301";
const userId = "5b0a26e8-3f6d-4f02-8c60-f4c32fa8a301";
const plotId = "ccddd250-e2f7-46b1-87dd-8ac31b26df01";
const demoId = "ccddd250-e2f7-46b1-87dd-8ac31b26df02";
const now = "2026-11-30T00:00:00Z";
const storage = new Map();
let db;
let failingTable;
let mfaFactors;
let mfaChallenge;
const mfaEmail = "mfa-admin@example.test";
function mfaToken(aal) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = encode({ alg: "HS256", typ: "JWT" }) + "." + encode({
    sub: userId, aal, role: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600,
  });
  return unsigned + "." + createHmac("sha256", "local fixture signing key").update(unsigned).digest("base64url");
}
const aal1Token = mfaToken("aal1");
const aal2Token = mfaToken("aal2");
function reset() {
  const basePlot = { project_key: "doha-hills", block_number: "A", status: "available", is_published: true, area_m2: 500, price: 500000, gallery_images: [], geometry: null, geometry_version: 1, updated_at: now };
  db = {
    plots: [{ ...basePlot, id: plotId, plot_number: "101", title: "قطعة معتمدة", is_demo: false }, { ...basePlot, id: demoId, plot_number: "D-99", title: "بيانات تجريبية", is_demo: true, status: "sold" }],
    inquiries: Array.from({ length: 103 }, (_, index) => ({
      id: randomUUID(), name: index === 0 ? "عميل قديم" : "عميل " + index, email: "local" + index + "@example.test",
      message: "رسالة مخصصة للاختبار فقط", phone: index === 0 ? "+966500000000" : null, status: "new",
      created_at: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
    })),
    profiles: [{ id: userId, role: "admin" }],
    services: [], offers: [], sales_members: [], guest_invitations: [], customer_requests: [], opening_desk_drafts: [], staff_activity_events: [], project_content: [], plot_geometry_versions: [],
    marketing_campaigns: [], marketing_visits: [],
    recovery: null, passwordUpdated: false,
    admin_audit_logs: [{ id: 1, table_name: "plots", record_id: plotId, changed_fields: { status: { old: "reserved", new: "available" } }, created_at: now }],
  };
  failingTable = null;
  mfaFactors = [];
  mfaChallenge = null;
  storage.clear();
}
reset();

function filterRows(rows, params) {
  const selected = params.get("or");
  const read = (row, field) => {
    const [column, jsonKey] = field.split("->>");
    return jsonKey ? row[column]?.[jsonKey] : row[column];
  };
  return rows.filter(row => {
    for (const [column, value] of params) {
      const cell = read(row, column);
      if (value === "is.null" && cell != null) return false;
      if (value.startsWith("eq.") && String(cell) !== value.slice(3)) return false;
      if (value.startsWith("like.") && value.endsWith("%") && !String(cell).startsWith(value.slice(5, -1))) return false;
      if (value.startsWith("neq.") && String(cell ?? "") === value.slice(4)) return false;
      if (value.startsWith("lte.") && String(cell ?? "") > value.slice(4)) return false;
      if (value.startsWith("in.(") && !value.slice(4, -1).split(",").includes(String(cell))) return false;
    }
    if (!selected) return true;
    return [...selected.matchAll(/(\w+(?:->>\w+)?)\.(ilike|imatch)\.("(?:\\.|[^"\\])*")/g)].some(([, field, operator, quoted]) => {
      const pattern = JSON.parse(quoted);
      const value = String(read(row, field) ?? "");
      if (operator === "imatch") return new RegExp(pattern, "i").test(value);
      const needle = pattern.slice(1, -1).replace(/\\(.)/g, "$1");
      return value.toLowerCase().includes(needle.toLowerCase());
    });
  });
}

function sortRows(rows, params) {
  const order = (params.get("order") ?? "").split(",").filter(Boolean);
  return [...rows].sort((left, right) => {
    for (const item of order) {
      const [column, direction, nulls] = item.split(".");
      if (left[column] == null || right[column] == null) {
        if (left[column] == null && right[column] == null) continue;
        return left[column] == null ? (nulls === "nullsfirst" ? -1 : 1) : (nulls === "nullsfirst" ? 1 : -1);
      }
      const result = typeof left[column] === "number" ? left[column] - right[column] : String(left[column]).localeCompare(String(right[column]), "ar");
      if (result) return direction === "desc" ? -result : result;
    }
    return 0;
  });
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://127.0.0.1:13912");
  const { pathname, searchParams } = url;
  const method = request.method;
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const raw = Buffer.concat(chunks);
  const body = raw.length && request.headers["content-type"]?.includes("application/json") ? JSON.parse(raw) : null;
  const json = (code, value, count) => {
    response.writeHead(code, { "content-type": "application/json", ...(count === undefined ? {} : { "content-range": "*/" + count }) });
    response.end(method === "HEAD" ? undefined : JSON.stringify(value));
  };
  if (pathname === "/__fixture/reset") { reset(); return json(200, {}); }
  if (pathname === "/__fixture/campaign") {
    db.marketing_campaigns.push({id:"11111111-1111-4111-8111-111111111111",code:"abcdef0123456789",influencer:"Synthetic influencer",platform:"snapchat",destination:"/riwa2",cost_sar:1500,active:true,scheduled_on:null,created_at:now});return json(200,{});
  }
  if (pathname === "/__fixture/fail") { failingTable = searchParams.get("table"); return json(200, {}); }
  if (pathname === "/__fixture/state") return json(200, { ...db, files: [...storage.keys()] });
  if (pathname === "/__fixture/doha-published") {
    db.plots = dohaReference.map(plot => ({id: "da722001-0510-4000-8000-" + String(plot.number).padStart(12,"0"), project_key:"doha-hills", plot_number:String(plot.number), block_number:String(plot.block), area_m2:plot.area, price:Math.round(plot.area*100)*plot.rate/100, status:"available", is_published:true, is_demo:false, geometry:null, geometry_version:1, gallery_images:[], updated_at:now}));
    return json(200, {});
  }
  if (pathname === "/__fixture/customer") {
    for (let index = 2; index <= 4; index++) db.plots.push({ ...db.plots[0], id: randomUUID(), plot_number: String(100 + index), title: "Comparable plot " + index });
    db.plots.push({ ...db.plots[0], id: randomUUID(), plot_number: "DRAFT", is_published: false });
    return json(200, {});
  }
  if (pathname === "/__fixture/plan") {
    db.project_content.push({ key: "site_profile", value: { whatsapp: "+966500000000" } });
    db.plots.push({ ...db.plots[0], id: randomUUID(), plot_number: "DRAFT-XX", is_published: false });
    return json(200, {});
  }

  if (pathname === "/__fixture/sales-workspace") {
    db.profiles.push({id:workspaceSalesId,role:"viewer"});
    db.sales_members.push({user_id:workspaceSalesId,name:"QA Sales",email:"workspace-sales@example.test",active:true});
    db.customer_requests.push({id:randomUUID(),category:"interest",project:"doha-hills",name:"Assigned QA lead",phone:"0500000011",status:"new",notes:"",created_at:now,assigned_to:workspaceSalesId,read_at:null,internal_notes:""});
    db.customer_requests.push({id:randomUUID(),category:"interest",project:"doha-hills",name:"Unassigned QA lead",phone:"0500000012",status:"new",notes:"",created_at:now,assigned_to:null,read_at:null,internal_notes:""});
    return json(200,{});
  }
  if (pathname === "/__fixture/sales-workspace-disable") {
    const member=db.sales_members.find(m=>m.user_id===workspaceSalesId);
    if(member) member.active=false;
    return json(200,{});
  }
  const isWorkspaceSales = request.headers.authorization === "Bearer mock-workspace-sales";
  const isViewer = request.headers.authorization === "Bearer mock-viewer";
  const isMfaAdmin = [aal1Token, aal2Token].some((token) => request.headers.authorization === "Bearer " + token);
  const email = isViewer ? "viewer@example.test" : "admin@example.test";
  const user = { id: userId, email, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: now };
  const workspaceUser = {...user,id:workspaceSalesId,email:"workspace-sales@example.test"};
  const mfaUser = { ...user, email: mfaEmail, factors: mfaFactors };
  const session = (token, account) => ({ access_token: token, refresh_token: "test-refresh", expires_in: 3600, token_type: "bearer", user: account });
  if (pathname === "/auth/v1/recover" && method === "POST") {
    db.recovery = { email: body.email, redirectTo: searchParams.get("redirect_to"), challenge: body.code_challenge, method: body.code_challenge_method };
    return json(200, {});
  }
  if (pathname === "/auth/v1/token" && searchParams.get("grant_type") === "pkce") {
    const verifier = body.code_verifier ?? "";
    const challenge = db.recovery?.method === "s256" ? createHash("sha256").update(verifier).digest("base64url") : verifier;
    if (body.auth_code !== "local-recovery-code" || !verifier || challenge !== db.recovery?.challenge) {
      return json(400, { code: "bad_code_verifier", message: "Invalid fixture recovery" });
    }
    db.recovery.challenge = null;
    if (db.recovery.email === workspaceUser.email) return json(200, session("mock-workspace-sales", workspaceUser));
    return json(200, { access_token: "mock-admin", refresh_token: "test-refresh", expires_in: 3600, token_type: "bearer", user });
  }
  if (pathname === "/auth/v1/token") {
    if (body.email === mfaEmail) return json(200, session(aal1Token, mfaUser));
    if(body.email === workspaceUser.email) return json(200, session("mock-workspace-sales", workspaceUser));
    return json(200, session(body.email === "viewer@example.test" ? "mock-viewer" : "mock-admin", user));
  }
  if (pathname === "/auth/v1/factors" && method === "POST" && isMfaAdmin) {
    const id = randomUUID();
    const friendly_name = body.friendly_name;
    mfaFactors.push({ id, friendly_name, factor_type: "totp", status: "unverified", created_at: now, updated_at: now });
    const qr_code = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><rect width="50" height="50"/></svg>';
    return json(200, { id, type: "totp", friendly_name, totp: { qr_code, secret: "SYNTHETICTOTPKEY" } });
  }
  const factorRoute = pathname.match(/^\/auth\/v1\/factors\/([^/]+)(?:\/(challenge|verify))?$/);
  if (factorRoute && isMfaAdmin) {
    const factor = mfaFactors.find((item) => item.id === factorRoute[1]);
    if (!factor) return json(404, { code: "mfa_factor_not_found" });
    if (method === "DELETE" && factor.status === "unverified") {
      mfaFactors = mfaFactors.filter((item) => item !== factor);
      return json(200, { id: factor.id });
    }
    if (factorRoute[2] === "challenge") {
      mfaChallenge = randomUUID();
      return json(200, { id: mfaChallenge, type: "totp", expires_at: Math.floor(Date.now() / 1000) + 300 });
    }
    if (factorRoute[2] === "verify" && body.challenge_id === mfaChallenge && body.code === "123456") {
      mfaChallenge = null;
      factor.status = "verified";
      return json(200, session(aal2Token, mfaUser));
    }
    return json(400, { code: "mfa_verification_failed", message: "Invalid fixture code" });
  }
  if (pathname === "/auth/v1/invite") {
    if (request.headers.authorization !== "Bearer local-sales-service-key") return json(403, {});
    return json(200, { ...user, id: randomUUID(), email: body.email });
  }
  if (pathname === "/auth/v1/verify" && method === "POST") {
    const member = db.sales_members[0];
    if (!member || body.type !== "invite" || body.token_hash !== "valid-fixture-invitation-token-hash") {
      return json(400, { code: "otp_expired", message: "Invalid fixture invite" });
    }
    return json(200, { access_token: "mock-sales", refresh_token: "test-refresh", expires_in: 3600,
      token_type: "bearer", user: { ...user, id: member.user_id, email: member.email } });
  }
  const defaultInviteToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjQxMDI0NDQ4MDB9.Zml4dHVyZQ";
  const defaultInviteSession = request.headers.authorization === "Bearer " + defaultInviteToken;
  if(defaultInviteSession && pathname === "/auth/v1/user" && db.sales_members[0]){
    if(method==="PUT"){if(!body.password)return json(400,{});db.passwordUpdated=true;}
    return json(200,{...user,id:db.sales_members[0].user_id,email:db.sales_members[0].email});
  }
  if (pathname === "/auth/v1/user" && method === "PUT") {
    if (isWorkspaceSales && body.password) {
      db.passwordUpdated = true;
      return json(200, workspaceUser);
    }
    if (request.headers.authorization === "Bearer mock-admin" && body.password) {
      db.passwordUpdated = true;
      return json(200, user);
    }
    if (request.headers.authorization !== "Bearer mock-sales" || !body.password) return json(403, {});
    return json(200, { ...user, id: db.sales_members[0].user_id, email: db.sales_members[0].email });
  }
  if (pathname === "/auth/v1/user") return json(200, isMfaAdmin ? mfaUser : isWorkspaceSales ? workspaceUser : user);
  if (pathname === "/auth/v1/logout") return json(200, {});
  if (pathname === "/rest/v1/rpc/save_opening_draft" || pathname === "/rest/v1/rpc/submit_opening_draft") {
    const permitted = request.headers.authorization === "Bearer local-sales-service-key";
    if (!permitted) return json(403,{});
    const staff=db.sales_members.find(r=>r.user_id===body.p_owner&&r.active);
    if(!staff&&!db.profiles.some(r=>r.id===body.p_owner&&r.role==="admin"))return json(403,{});
    const d=db.opening_desk_drafts.find(r=>r.id===body.p_id);
    if(d&&d.owner_id!==body.p_owner)return json(200,"unavailable");
    if(d?.submitted_at)return json(200,"submitted");
    if(pathname.endsWith("save_opening_draft")){
      const row={id:body.p_id,owner_id:body.p_owner,name:body.p_name,phone:body.p_phone,notes:body.p_notes,revision:body.p_revision,updated_at:new Date().toISOString(),submitted_at:null};
      if(d&&d.revision>row.revision)return json(200,"stale");
      if(d&&d.revision===row.revision&&(d.name!==row.name||d.phone!==row.phone||d.notes!==row.notes))return json(200,"stale");
      if(d)Object.assign(d,row);else db.opening_desk_drafts.push(row);
      return json(200,"saved");
    }
    if(!d)return json(200,"unavailable");
    if(d.revision!==body.p_revision)return json(200,"stale");
    const phone=d.phone.replace(/[^0-9+]/g,"");
    if(d.name.trim().length<2||!/^[+]?[0-9]{10,15}$/.test(phone))return json(200,"invalid");
    db.customer_requests.push({id:d.id,name:d.name.trim(),phone,notes:d.notes,project:"doha-hills",category:"interest",status:"new",submission_kind:"internal",assigned_to:staff?.user_id??null,created_at:new Date().toISOString()});
    db.staff_activity_events.push({id:db.staff_activity_events.length+1,actor_id:d.owner_id,table_name:"customer_requests",record_ref:d.id,action:"INSERT",created_at:new Date().toISOString()});
    Object.assign(d,{name:"",phone:"",notes:"",submitted_at:new Date().toISOString()});return json(200,"submitted");
  }
  if (pathname === "/rest/v1/rpc/read_guest_invitation") {
    const invitations = db.guest_invitations.filter(row => row.token === body.invite_token &&
      !row.revoked_at && Date.parse(row.expires_at) > Date.now());
    return json(200, invitations.map(({ guest_name, message, expires_at }) => ({ guest_name, message, expires_at })));
  }
  if (pathname === "/rest/v1/rpc/marketing_campaign_report") {
    if(request.headers.authorization!=="Bearer mock-admin")return json(403,{});
    return json(200,db.marketing_campaigns.map(c=>{const visits=db.marketing_visits.filter(v=>v.campaign_id===c.id);const i=db.inquiries.filter(r=>visits.some(v=>v.id===r.marketing_visit_id));const r=db.customer_requests.filter(r=>visits.some(v=>v.id===r.marketing_visit_id));return {...c,visitors:visits.length,whatsapp:visits.filter(v=>v.whatsapp_at).length,phone:visits.filter(v=>v.phone_at).length,inquiries:i.length,requests:r.length,converted:new Set([...i,...r].map(x=>x.marketing_visit_id)).size};}));
  }
  if (pathname === "/rest/v1/rpc/doha_preview_estimates") {
    return json(200, dohaReference.map((plot) => {
      const draft = db.plots.find((row) => row.id === "da722001-0510-4000-8000-" + String(plot.number).padStart(12, "0"));
      return {plot_number: String(plot.number), block_number: String(plot.block),
        area_m2: draft?.area_m2 ?? plot.area, price: draft?.price ?? Math.round(plot.area * 100) * plot.rate / 100};
    }));
  }
  if (pathname === "/rest/v1/rpc/apply_approved_plan") {
    const records = db.plots.filter(row => row.project_key === body.p_project && !row.is_demo);
    if (records.length !== Object.keys(body.p_snapshot).length ||
      records.some(row => {
        const seen = body.p_snapshot[row.id];
        return !seen || seen.version !== row.geometry_version || seen.block !== row.block_number || seen.number !== row.plot_number;
      })) {
      return json(409, { code: "fixture_stale" });
    }
    for (const change of body.p_rows) {
      const row = records.find(item => item.id === change.id);
      if (!row) return json(400, {});
      db.plot_geometry_versions.push({ plot_id: row.id, version: row.geometry_version, changed_at: now, geometry: row.geometry });
      row.geometry = change.geometry;
      row.geometry_version++;
    }
    return json(200, body.p_rows.length);
  }

  if (pathname.startsWith("/storage/v1/object/")) {
    const key = decodeURIComponent(pathname.split("/project-media/")[1] ?? "");
    if (method === "POST") { storage.set(key, raw); return json(200, { Key: "project-media/" + key }); }
    if (method === "DELETE") {
      for (const prefix of body.prefixes) storage.delete(prefix);
      return json(200, []);
    }
    if (storage.has(key)) { response.writeHead(200, { "content-type": "image/png" }); return response.end(storage.get(key)); }
    return json(404, {});
  }

  const table = pathname.split("/").at(-1);
  if (!(table in db)) return json(404, {});
  if (table === failingTable) return json(500, { code: "fixture-unavailable", message: "Test outage" });
  const asAdmin = request.headers.authorization === "Bearer mock-admin" || isMfaAdmin;
  const asService=request.headers.authorization==="Bearer local-sales-service-key";
  if (table==="opening_desk_drafts"&&!asService)return json(403,{});
  if (table==="staff_activity_events"&&!asAdmin&&!asService)return json(403,{});
  if (["marketing_campaigns","marketing_visits"].includes(table)&&!asAdmin&&!asService)return json(403,{});
  const asWorkspaceSales = isWorkspaceSales && db.sales_members.some(m=>m.user_id===workspaceSalesId&&m.active);
  if (table === "customer_requests" && (method === "POST" ? !asService : !asAdmin && !asWorkspaceSales)) return json(403, {});
  if (table === "inquiries" && method !== "POST" && !asAdmin && !(asWorkspaceSales && ["GET","HEAD"].includes(method))) return json(403, {});
  const rows = table === "profiles" && isViewer ? [{ ...db.profiles[0], role: "viewer" }] :
    table === "profiles" && isWorkspaceSales ? db.profiles.filter(row=>row.id===workspaceSalesId) :
    table === "sales_members" && isWorkspaceSales ? db.sales_members.filter(row=>row.user_id===workspaceSalesId) :
    table === "customer_requests" && asWorkspaceSales ? db.customer_requests.filter(row=>row.assigned_to===workspaceSalesId) :
    table === "project_content" && !asAdmin && method === "GET" ? db[table].filter((row) => row.key === "site_profile" || row.value.published === true) : db[table];
  const matching = filterRows(rows, searchParams);
  if (method === "GET" || method === "HEAD") {
    const offset = Number(searchParams.get("offset")) || 0;
    const limit = Number(searchParams.get("limit")) || matching.length;
    const results = sortRows(matching, searchParams).slice(offset, offset + limit);
    if (request.headers.accept?.includes("vnd.pgrst.object")) return json(200, results[0] ?? null, matching.length);
    return json(200, results, matching.length);
  }
  if (method === "POST") {
    if (table==="marketing_visits") {if(!asService)return json(403,{});if(!rows.some(r=>r.campaign_id===body.campaign_id&&r.visitor_key===body.visitor_key))rows.push({id:randomUUID(),created_at:now,...body});return json(201,[]);}
    if (table==="marketing_campaigns") {const row={id:randomUUID(),created_at:now,...body};rows.push(row);return json(201,row);}
    if (table === "inquiries") {
      const phone = String(body.phone ?? "").replace(/[().\-\s]/g, "");
      if (String(body.name ?? "").trim().length < 2 || !/^\+?\d{8,15}$/.test(phone) || String(body.message ?? "").length < 5) return json(400, {code:"fixture-invalid-inquiry"});
      rows.push({ id: randomUUID(), status: "new", created_at: new Date().toISOString(), ...body });
      return json(201, []);
    }
    if (table === "customer_requests") {
      if (rows.some((row) => row.id === body.id)) return json(409, { code: "23505", message: "customer_requests_pkey" });
      rows.push({ id: randomUUID(), status: "new", created_at: new Date().toISOString(), ...body });
      return json(201, []);
    }
    if (table === "guest_invitations") {
      const row = { id: randomUUID(), token: randomUUID(), created_at: new Date().toISOString(), revoked_at: null, ...body };
      rows.push(row);
      return json(201, row);
    }
    if (table === "project_content") {
      const row = { ...body, updated_at: new Date().toISOString() };
      db[table] = [...rows.filter((item) => item.key !== row.key), row];
      if (request.headers.accept?.includes("vnd.pgrst.object")) return json(201, row);
      if (request.headers.prefer?.includes("return=representation")) return json(201, [row]);
    }
    else rows.push({ id: randomUUID(), created_at: now, ...(table === "plots" ? { geometry_version: 1, updated_at: now } : {}), ...body });
    return json(201, []);
  }
  if (method === "DELETE") {
    db[table] = rows.filter(row => !matching.includes(row));
    return json(200, matching);
  }
  if (method === "PATCH") {
    for (const row of matching) {
      if (table === "plots" && "geometry" in body && JSON.stringify(row.geometry) !== JSON.stringify(body.geometry)) {
        db.plot_geometry_versions.push({ plot_id: row.id, version: row.geometry_version, changed_at: now, geometry: row.geometry });
        row.geometry_version++;
      }
      Object.assign(row, body);
      if (table === "plots" || table === "project_content") row.updated_at = new Date().toISOString();
    }
    return json(200,request.headers.accept?.includes("vnd.pgrst.object")?matching[0]??null:matching);
  }
  return json(405, {});
});
server.listen(13912, "127.0.0.1");
