import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
const source = path => readFile(new URL("../../"+path,import.meta.url),"utf8");

test("shared public navigation does not speculatively render expensive destinations", async()=>{
  for(const path of ["app/[locale]/page.tsx","components/Header.tsx","components/Footer.tsx","app/doha_pdf/page.tsx"]){
    const content=await source(path);
    const tags=content.match(/<Link\b(?:(?!>).)*>/gs)??[];
    assert.ok(tags.length>0,path);
    for(const tag of tags) assert.match(tag,/\bprefetch=\{false\}/,path);
  }
});

test("public footer uses anonymous RLS and reads only the site profile",async()=>{
  const footer=await source("components/Footer.tsx");
  assert.match(footer,/createPublicClient\(\)/);
  assert.doesNotMatch(footer,/await createClient\(\)/);
  assert.match(footer,/\.eq\("key", "site_profile"\)/);
});

test("documented Doha building configuration is consistent on both detail routes and campaign",async()=>{
  const phrase="نظام البناء: ٤ أدوار وملحق، و٦ أدوار وملحق للقطع المحددة على الواجهة";
  for(const path of ["app/doha/page.tsx","app/doha_pdf/page.tsx","components/DohaProjectIntro.tsx"]) {
    const content=await source(path);
    assert.ok(content.includes(phrase),path);
  }
  assert.ok((await source("components/DohaProjectIntro.tsx")).includes("Building system: 4 floors and an annex, or 6 floors and an annex for designated frontage plots"));
  assert.match(await source("components/DohaResidentialExplorer.tsx"),/dohaBuildingSystem\(row\.number, locale\)/);
  assert.match(await source("components/ParcelFacts.tsx"),/dohaBuildingSystem\(parcel\.plot_number, locale\)/);
});
