import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";

const source = path => readFile(new URL("../../"+path,import.meta.url),"utf8");
const load = async path => import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(await source(path))).toString("base64"));
const {getDictionary}=await load("lib/dictionaries.ts");
const {stationProjects}=await load("lib/station-projects.ts");

test("both languages describe the real enquiry journey without stale contact placeholders",()=>{
  for(const locale of ["ar","en"]){
    const d=getDictionary(locale);
    assert.match(d.home.contactText,/واتساب|WhatsApp/);
    assert.doesNotMatch(d.home.contactText,/ستُضاف|will be added/);
    assert.doesNotMatch(d.home.contactCta,/قريبًا|coming soon/);
    assert.match(d.home.inquiryForm.phone,/إلزامي|required/);
    assert.ok(d.home.inquiryForm.success);
    assert.ok(d.meta.title.includes(locale==="ar"?"عوايد":"Awaed"));
  }
});
test("the stations retain distinct commercial purposes",()=>{
  assert.match(stationProjects["al-bashayer"].ar.offer,/تأجير/);
  assert.match(stationProjects["al-bashayer"].en.offer,/lease/);
  assert.match(stationProjects.dhahban.ar.offer,/بالكامل/);
  assert.match(stationProjects.dhahban.en.offer,/Entire project/);
});
test("preview deployment remains manual, restricted to unified branch and exact approved revision",async()=>{
  const workflow=await source(".github/workflows/deploy-cloudflare.yml");
  assert.match(workflow,/on:\s+workflow_dispatch:/);
  assert.doesNotMatch(workflow,/^  (push|pull_request|schedule):/m);
  assert.match(workflow,/github.ref == 'refs\/heads\/integration\/awaed-unified-preview'/);
  assert.match(workflow,/inputs.confirm_preview_deployment == true/);
  assert.match(workflow,/test "\$APPROVED_SHA" = "\$GITHUB_SHA"/);
  assert.match(workflow,/ref: \$\{\{ github.sha \}\}/);
  assert.doesNotMatch(workflow,/PREVIEW_RECOVERY_SIGNING_KEY|AWAED_RECOVERY_SIGNING_KEY:/);
  const wrangler=JSON.parse(await source("wrangler.jsonc"));
  assert.ok(wrangler.env.preview.secrets.required.includes("AWAED_RECOVERY_SIGNING_KEY"));
  assert.doesNotMatch(workflow,/randomBytes/);
  assert.match(workflow,/wrangler deploy --config wrangler.jsonc --env preview/);
});

const serviceCopy=await load("lib/public-service-copy.ts");
test("service copy retains authored language and marks mismatches without pretending to translate",()=>{
  const ar={id:"1",title:"الاستثمار العقاري",description:"فرص استثمارية"};
  const en={id:"2",title:"Real Estate Investment",description:"Investment opportunities"};
  assert.equal(serviceCopy.serviceTextLanguage(ar.title),"ar");
  assert.equal(serviceCopy.serviceTextLanguage(en.title),"en");
  assert.equal(serviceCopy.serviceTextLanguage("Awaed عوايد"),undefined);
  assert.equal(serviceCopy.serviceTextLanguage("123"),undefined);
  assert.equal(serviceCopy.serviceUsesOtherLanguage(ar,"en"),true);
  assert.equal(serviceCopy.serviceUsesOtherLanguage(en,"ar"),true);
  assert.equal(serviceCopy.serviceUsesOtherLanguage(ar,"ar"),false);
  assert.deepEqual(serviceCopy.filterPublicServices([ar,en,{id:"3",title:"المقاولات العامة",description:"خدمة"}]),[ar,en]);
  assert.match(serviceCopy.serviceWhatsAppNote("ar"),/بعد حفظ بياناتك/);
  assert.match(serviceCopy.serviceWhatsAppNote("en"),/after your details are saved/);
});
test("service pages share one policy and use anonymous published reads",async()=>{
  for(const path of ["app/[locale]/services/page.tsx","components/CompanyServices.tsx"]){
    const s=await source(path);
    assert.match(s,/createPublicClient\(\)/);
    assert.match(s,/\.eq\("is_published",true\)/);
    assert.match(s,/filterPublicServices/);
    assert.match(s,/dir="auto"/);
  }
  assert.match(await source("app/[locale]/services/page.tsx"),/initialServices=\{services\}/);
});

test("public editorial copy does not describe the project as an attached advertisement",async()=>{
  for(const locale of ["ar","en"]){
    const d=getDictionary(locale);
    for(const copy of [d.home.mapCaption,d.home.overviewText,d.project.intro,d.project.aboutText,d.masterplan.intro]){
      assert.doesNotMatch(copy,/المرفق|وفق الإعلان|حسب الإعلان|supplied (flyer|project|materials)|source plan/i);
    }
    assert.match(d.demo.note,/نموذجية|sample data/);
    assert.match(d.masterplan.schematicNote,/قيد الاعتماد|pending confirmation/);
  }
  const home=await source("app/[locale]/page.tsx");
  assert.doesNotMatch(home,/المرفقين|وفق الإعلان|supplied flyer|source plan/i);
  assert.match(home,/شراكات التطوير العقاري/);
  assert.match(await source("components/CompanyServices.tsx"),/رخصة فال/);
});

test("homepage omits the removed amenity cards",async()=>{
  const home=await source("app/[locale]/page.tsx");
  assert.doesNotMatch(home,/Community amenities|<Amenity\b/);
});

test("owner-approved property and offer copy preserves factual statuses and removes internal notes",async()=>{
  const props=await source("app/[locale]/properties/page.tsx");
  assert.match(props,/البحث عن عقار/);
  assert.match(props,/رقم البلك/);
  assert.match(props,/عدد العقارات:/);
  assert.doesNotMatch(props,/الصورة ستضاف قريبًا|البحث باللغة الطبيعية \(تجريبي\)|راجع الفلاتر المستخرجة|العقارات المنشورة/);
  assert.match(props,/parcelStatuses\[property.status\]/);
  assert.match(props,/\.eq\("is_demo", false\)/);
  const offers=await source("app/[locale]/offers/page.tsx");
  assert.doesNotMatch(offers,/اعتماد نشرها من الإدارة|العروض العقارية التي تعتمدها الشركة/);
  assert.match(offers,/لا توجد عروض حاليًا/);
  assert.match(await source("app/[locale]/projects/page.tsx"),/past.length > 0 && <section/);
  assert.doesNotMatch(await source("components/Footer.tsx"),/اضغط على الرقم واختر طريقة التواصل/);
  assert.doesNotMatch(await source("components/InquiryForm.tsx"),/جهّزنا لك الرسالة/);
  assert.match(getDictionary("ar").home.facts.map(x=>x.label).join(" "),/المساحة الإجمالية/);
  assert.doesNotMatch(JSON.stringify(getDictionary("ar").home.facts),/سيُضاف لاحقًا/);
  assert.doesNotMatch(JSON.stringify(getDictionary("en").home.facts),/To be provided/);
  assert.equal(stationProjects.dhahban.ar.offer,"المشروع للبيع بالكامل");
});
test("map copy removes technical source explanations but does not certify approximate or simulated data",async()=>{
  const geo=await source("components/DohaGeoPlan.tsx");
  assert.doesNotMatch(geo,/حدود القطع والمرافق من ملفات GIS/);
  const explorer=await source("components/DohaResidentialExplorer.tsx");
  assert.match(explorer,/إسناد الشوارع والأبعاد تقريبي/);
  assert.match(explorer,/المخطط غير معتمد مساحيًا/);
  assert.match(explorer,/بيانات تجريبية — حالات البيع افتراضية/);
  assert.match(explorer,/عروض الطرق غير مؤكدة/);
  assert.doesNotMatch(explorer,/حدود GIS مسقطة|ملفات GIS المرسلة/);
  const local=await source("components/LocalProjectPlan.tsx");
  assert.match(local,/المساحة التقديرية/);
  assert.doesNotMatch(local,/active\.source\?\.\[lang\]/);
  assert.match(local,/plan\.notice\[lang\]/);
  assert.match(await source("data/local-project-plans.ts"),/القرار المساحي المرفق بعرض محطة ذهبان/);
});

test("Doha Hills approved rates cover exactly 71 residential plots without changing reported estimates", async()=>{
  const record=JSON.parse(await source("docs/data/doha-hills-preliminary-pricing.json"));
  const rows=JSON.parse(await source("data/doha-residential-plan.json"));
  const gis=JSON.parse(await source("data/doha-gis-722.json"));
  const approval=record.rate_approval;
  assert.equal(approval.status,"approved");
  assert.equal(record.approval_status,"pending_final_review");
  assert.deepEqual(approval.tier_rates_sar_per_m2,[2800,3000,3200,3500]);
  const expected=new Map();
  for(const [tier,ranges] of [[[18,25],[69,71]],[[10,17]],[[38,46]],[[1,9],[26,37],[47,68]]].entries()){
    for(const [start,end] of ranges)for(let n=start;n<=end;n++){assert.ok(!expected.has(n));expected.set(n,{tier:tier+1,rate:[2800,3000,3200,3500][tier]});}
  }
  assert.equal(expected.size,71);
  assert.equal(rows.length,71);
  assert.equal(record.plots.length,71);
  for(const row of rows){const e=expected.get(Number(row.number));assert.equal(row.rate,e.rate);assert.equal(row.tier,e.tier);}
  for(const row of record.plots){const e=expected.get(Number(row.plot_number));assert.equal(row.price_per_m2_sar,e.rate);assert.equal(row.pricing_tier,e.tier);}
  assert.equal(new Set(rows.map(row=>Number(row.number))).size,71);
  assert.equal(new Set(record.plots.map(row=>Number(row.plot_number))).size,71);
  assert.deepEqual(record.reported_summary.tier_totals_sar,[30856644,17460000,18955488,111755298]);
  assert.equal(record.reported_summary.estimated_total_sar,179027430);
  assert.equal(record.reported_summary.discounted_tiers_target_sar,67272132);
  assert.equal(record.reported_summary.net_residential_area_m2,54693.902);
  const residential=gis.features.filter(f=>f.properties.land_use==="residential");
  assert.equal(residential.length,71);
  assert.ok(residential.every(f=>expected.has(Number(f.properties.plot_number))));
  assert.equal(rows.reduce((sum,p)=>sum+Math.round(p.area*100)*p.rate,0)/100,179027412);
});

test("Al Bashayer visibility fails closed until explicitly enabled",async()=>{
  const {bashayerVisibility}=await load("lib/project-visibility.ts");
  for(const value of [null,{}, {published:true}, {published:false,portfolio_visible:true}, {published:true,portfolio_visible:false}]) assert.equal(bashayerVisibility(value),false);
  assert.equal(bashayerVisibility({published:true,portfolio_visible:true}),true);
});
test("owner-approved corporate identity is complete in both languages",async()=>{
  const {companyIdentity}=await load("lib/company-identity.ts");
  assert.equal(companyIdentity.ar.slogan,"نُسوّق الفرص ونصنع القيمة");
  for(const lang of ["ar","en"]){
    assert.equal(companyIdentity[lang].values.length,5);
    assert.equal(companyIdentity[lang].fields.length,6);
    for(const field of ["about","vision","mission","slogan"])assert.ok(companyIdentity[lang][field].length>0);
  }
});
