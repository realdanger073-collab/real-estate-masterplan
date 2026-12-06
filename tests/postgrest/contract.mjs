import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const suffix = randomBytes(6).toString("hex");
const network = "awaed-check-" + suffix;
const database = network + "-db";
const api = network + "-api";
const password = randomBytes(18).toString("hex");
const jwtSecret = randomBytes(32).toString("hex");
const directory = new URL("../../", import.meta.url);
const administrator = "20000000-0000-4000-8000-000000000001";
const employee = "20000000-0000-4000-8000-000000000002";
const otherEmployee = "20000000-0000-4000-8000-000000000003";
const disabledEmployee = "20000000-0000-4000-8000-000000000004";
const text = 'أحمد O\'Neil "اختبار", 20%*_';
let apiBase;

function docker(args, input) {
  const result = spawnSync("docker", args, { input, encoding: "utf8", windowsHide: true });
  assert.equal(result.error, undefined, "Docker CLI must be available for the isolated contract");
  assert.equal(result.status, 0, "Docker " + args[0] + " failed: " + result.stderr.trim());
  return result.stdout.trim();
}

function sql(sqlText) {
  return docker(["exec", "-i", database, "psql", "-X", "-v", "ON_ERROR_STOP=1", "-U", "postgres", "-d", "awaed_test"], sqlText);
}

async function apply(path) {
  console.log("Applying " + path + " to disposable PostgreSQL");
  sql(await readFile(new URL(path, directory), "utf8"));
}

async function waitFor(check, description) {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (await check()) return;
    await delay(500);
  }
  throw new Error(description + " did not become ready");
}

function token(role, sub, aal = "aal1") {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const payload = { role, sub, aal, exp: Math.floor(Date.now() / 1000) + 600 };
  const unsigned = encode({ typ: "JWT", alg: "HS256" }) + "." + encode(payload);
  return unsigned + "." + createHmac("sha256", jwtSecret).update(unsigned).digest("base64url");
}

async function request(path, { jwt, filters, data } = {}) {
  const url = new URL(path, apiBase);
  if (filters) url.search = new URLSearchParams(filters);
  const headers = { Prefer: "count=exact" };
  if (jwt) headers.Authorization = "Bearer " + jwt;
  if (data) headers["Content-Type"] = "application/json";
  return fetch(url, { headers, method: data ? "POST" : "GET", body: data && JSON.stringify(data), signal: AbortSignal.timeout(5000) });
}

async function rows(path, options) {
  const response = await request(path, options);
  assert.ok(response.ok, path + " returned HTTP " + response.status);
  return { data: await response.json(), count: Number(response.headers.get("content-range")?.split("/").at(-1)) };
}

async function verifyApi() {
  const raw = await readFile(new URL("lib/admin-pagination.ts", directory), "utf8");
  const javascript = stripTypeScriptTypes(raw);
  const { adminSearchFilter } = await import("data:text/javascript;base64," + Buffer.from(javascript).toString("base64"));
  const admin = token("authenticated", administrator, "aal2");
  const firstFactor = token("authenticated", administrator);
  const sales = token("authenticated", employee);
  const otherSales = token("authenticated", otherEmployee);
  const disabled = token("authenticated", disabledEmployee);
  const service = token("service_role");

  for (const [kind, field, total] of [["crm", "name", 205], ["sales-quote", "customer", 105]]) {
    const filters = { key: "like." + kind + ":%", select: "key,value", order: "updated_at.desc,key.asc", offset: total - 5, limit: 20 };
    const last = await rows("/project_content", { jwt: admin, filters });
    assert.equal(last.count, total);
    assert.equal(last.data.length, 5);
    const found = await rows("/project_content", {
      jwt: admin,
      filters: { ...filters, offset: 0, or: "(" + adminSearchFilter(text, "value->>" + field) + ")" },
    });
    assert.equal(found.count, 1);
    assert.equal(found.data[0].value[field], text);
  }
  console.log("PostgREST literal search, exact counts and JSON-field pagination passed");

  const quotes = { select: "key", key: "like.sales-quote:%" };
  for (const [jwt, expected] of [[admin, 105], [sales, 105], [firstFactor, 0], [otherSales, 0], [disabled, 0], [undefined, 0]]) {
    assert.equal((await rows("/project_content", { jwt, filters: quotes })).count, expected);
  }
  assert.deepEqual((await rows("/plots", { filters: { select: "plot_number" } })).data, [{ plot_number: "2" }]);
  assert.ok([401, 403, 404].includes((await request("/rpc/doha_preview_estimates")).status));
  console.log("PostgREST published plot visibility, quote permissions and AAL2 passed");

  const inquiry = { name: "Synthetic inquiry", phone: "0500000000", message: "Synthetic fixture only" };
  assert.ok([401, 403].includes((await request("/inquiries", { data: inquiry })).status));
  assert.equal((await request("/inquiries", { jwt: service, data: inquiry })).status, 201);
  assert.equal((await rows("/inquiries", { jwt: admin })).count, 1);
  assert.equal((await request("/customer_requests", { jwt: service, data: {
    category: "interest", project: "riwa-1", name: "Synthetic request", phone: "0500000001",
  } })).status, 201);
  const audit = await rows("/admin_audit_logs", {
    jwt: admin,
    filters: { select: "changed_fields", table_name: "eq.customer_requests", action: "eq.INSERT" },
  });
  assert.deepEqual(audit.data, [{ changed_fields: { status: "new", assignment_changed: false } }]);
  console.log("PostgREST inquiry service grant and request audit metadata passed");
}

try {
  docker(["network", "create", network]);
  docker(["run", "-d", "--rm", "--name", database, "--network", network,
    "-e", "POSTGRES_DB=awaed_test", "-e", "POSTGRES_PASSWORD=" + password, "postgres:17"]);
  await waitFor(() => spawnSync("docker", ["exec", database, "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "awaed_test"]).status === 0, "PostgreSQL");
  await apply("tests/postgrest/bootstrap.sql");
  sql("alter role authenticator password '" + password + "';");
  await apply("supabase/schema.sql");
  for (const migration of (await readdir(new URL("supabase/migrations/", directory))).sort()) {
    await apply("supabase/migrations/" + migration);
  }
  await apply("scripts/doha-preview-publication-guard.sql");
  await apply("scripts/doha-preview-estimates.sql");
  await apply("docs/security-maintenance/01-review-only.sql");
  await apply("docs/security-maintenance/02-admin-mfa-review-only.sql");
  const quoteText = text.replaceAll("'", "''");
  sql(
    "insert into auth.users(id) values ('" + administrator + "'),('" + employee + "'),('" + otherEmployee + "'),('" + disabledEmployee + "');" +
    "update public.profiles set role='admin' where id='" + administrator + "';" +
    "insert into public.sales_members(user_id,name,email,active) select id,'Synthetic employee',id || '@example.test', id <> '" + disabledEmployee + "' from auth.users where id <> '" + administrator + "';" +
    "insert into public.plots(id,plot_number,block_number,area_m2,price,is_published,status) values " +
    "('da722001-0510-4000-8000-000000000001','1','1',100,10000,false,'not_offered'),(gen_random_uuid(),'2','1',200,20000,true,'available');"
  );
  for (const [kind, field, total, owner] of [["crm", "name", 205, administrator], ["sales-quote", "customer", 105, employee]]) {
    sql("insert into public.project_content(key,updated_at,value,updated_by) " +
      "select '" + kind + ":' || gen_random_uuid(), timestamptz '2026-02-01 00:00Z' + i * interval '1 minute'," +
      "jsonb_build_object('" + field + "', case i when 0 then '" + quoteText + "' when 1 then '" +
      quoteText.replace("*", "%") + "' else 'Synthetic ' || i end), '" + owner +
      "' from generate_series(0," + (total - 1) + ") i;");
  }
  docker(["run", "-d", "--rm", "--name", api, "--network", network, "-p", "127.0.0.1::3000",
    "-e", "PGRST_DB_URI=postgres://authenticator:" + password + "@" + database + ":5432/awaed_test",
    "-e", "PGRST_DB_ANON_ROLE=anon", "-e", "PGRST_DB_SCHEMAS=public", "-e", "PGRST_JWT_SECRET=" + jwtSecret,
    "postgrest/postgrest:v14.12"]);
  const port = docker(["port", api, "3000/tcp"]).match(/127\.0\.0\.1:(\d+)$/)?.[1];
  assert.ok(port, "PostgREST must be exposed only on loopback");
  apiBase = "http://127.0.0.1:" + port;
  await waitFor(() => request("/").then((response) => response.ok, () => false), "PostgREST");
  await verifyApi();
} finally {
  for (const container of [api, database]) {
    spawnSync("docker", ["rm", "-f", container], { windowsHide: true });
  }
  spawnSync("docker", ["network", "rm", network], { windowsHide: true });
}
