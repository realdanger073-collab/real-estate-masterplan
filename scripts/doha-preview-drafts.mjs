import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const source = JSON.parse(await readFile(new URL("../data/doha-residential-plan.json", import.meta.url), "utf8"));
const mode = process.argv[2];
assert(["rehearse", "apply", "rollback-sql"].includes(mode), "Pass rehearse, apply, or rollback-sql");
assert.equal(process.env.AWAED_TARGET_PROJECT, "kjajmbhuntdouhockaao", "Preview project only");
assert.equal(source.length, 71);
const rows = source.map((row, index) => {
  assert.equal(row.number, index + 1);
  assert(Number.isInteger(row.block) && row.block >= 1 && row.block <= 8);
  assert(Number.isFinite(row.area) && row.area > 0);
  assert.equal(row.rate, [2800, 3000, 3200, 3500][row.tier - 1]);
  const id = "da722001-0510-4000-8000-" + String(row.number).padStart(12, "0");
  return `('${id}'::uuid,'${row.number}','${row.block}',${row.area.toFixed(2)},${(Math.round(row.area * 100) * row.rate / 100).toFixed(2)})`;
});
const transaction = `begin;
create temporary table doha_seed(id uuid, plot_number text, block_number text, area_m2 numeric, price numeric) on commit drop;
insert into doha_seed values ${rows.join(",\n")};
lock table public.plots in share row exclusive mode;
`;
if (mode === "rollback-sql") {
  console.log(transaction + `
delete from public.plots p using doha_seed s
where p.id=s.id and p.project_key='doha-hills' and p.plot_number=s.plot_number
  and p.block_number=s.block_number and p.area_m2=s.area_m2 and p.price=s.price
  and p.updated_at=p.created_at and not p.is_published and p.status='not_offered'
  and not p.is_demo and p.geometry is null;
rollback;`);
} else {
  console.log(transaction + `
do $guard$
begin
  if not exists(select 1 from public.project_content where key='project:doha-hills') then
    raise exception 'Doha Hills project must exist';
  end if;
  if exists(select 1 from doha_seed s join public.plots p
      on p.project_key='doha-hills' and p.plot_number=s.plot_number and p.block_number=s.block_number
      where p.id<>s.id) then raise exception 'Conflicting source identity'; end if;
end
$guard$;
insert into public.plots (id, project_key, plot_number, block_number, area_m2, price, status, is_published, is_demo)
select id, 'doha-hills', plot_number, block_number, area_m2, price, 'not_offered', false, false from doha_seed
on conflict (id) do nothing;
do $verify$
begin
  if (select count(*) from public.plots p join doha_seed s using(id)
    where p.project_key='doha-hills' and p.block_number=s.block_number and p.plot_number=s.plot_number
    and p.area_m2=s.area_m2 and p.price=s.price and not p.is_published and not p.is_demo
    and p.status='not_offered' and p.geometry is null) <> 71
  then raise exception 'Draft verification failed'; end if;
end
$verify$;
set local role anon;
do $verify$
begin
  if exists(select 1 from public.plots where id::text like 'da722001-0510-4000-8000-%')
  then raise exception 'Drafts exposed to anonymous readers'; end if;
end
$verify$;
reset role;
select count(*) as draft_count, sum(p.area_m2) as area_m2, sum(p.price) as preliminary_sar
from public.plots p join doha_seed s using(id);
` + (mode === "apply" ? "commit;" : "rollback;"));
}
