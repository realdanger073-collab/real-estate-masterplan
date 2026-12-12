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
  const phrase="\u0646\u0638\u0627\u0645 \u0627\u0644\u0628\u0646\u0627\u0621 \u0623\u0631\u0628\u0639\u0629 \u0623\u062f\u0648\u0627\u0631 \u0648\u0645\u0644\u062d\u0642";
  for(const path of ["app/doha/page.tsx","app/doha_pdf/page.tsx","components/DohaProjectIntro.tsx"]) assert.ok((await source(path)).includes(phrase),path);
  assert.match(await source("components/DohaProjectIntro.tsx"),/four floors and an annex/);
});
