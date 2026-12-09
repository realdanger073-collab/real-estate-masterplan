import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
const source=await readFile(new URL('../../lib/preview-tracking-harness.ts',import.meta.url),'utf8');
const m=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64'));
const origin=m.qaHarnessOrigin,path=m.qaHarnessPath,base=origin+path;
const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
const snap='?ScTestModeId='+a+'&ScCid='+b;
function fixture({mode='clean',url=base,flag='1',approval,prior=null,referrer='',frame=false}={}){
 const scripts=[],replaces=[],listeners={},nodes=new Map();
 for(const id of ['state','analytics','advertising','decline','lead','whatsapp','phone'])nodes.set(id,{disabled:['lead','whatsapp','phone'].includes(id),textContent:'',addEventListener(_,f){this.click=f}});
 function storage(entries){const d=new Map(entries);return{getItem:k=>d.has(k)?d.get(k):null,setItem:(k,v)=>d.set(k,String(v)),removeItem:k=>d.delete(k)}}
 const location=new URL(url);location.replace=v=>replaces.push(v);
 const sessionStorage=storage([[m.qaHarnessSessionKey,flag],[m.qaHarnessApprovalKey,approval??(location.search||'clean')]]);
 const localStorage=storage(prior===null?[]:[['awaed-analytics-consent',prior]]);
 const document={referrer,getElementById:id=>nodes.get(id)||scripts.find(s=>s.id===id)||null,createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}};
 const ctx={location,sessionStorage,localStorage,document,addEventListener:(k,f)=>listeners[k]=f};ctx.window=ctx;ctx.top=frame?{}:ctx;
 const script=m.qaHarnessHtml(mode).match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInNewContext(script,ctx);
 return{ctx,scripts,replaces,listeners,nodes,sessionStorage,localStorage,click:id=>nodes.get(id).click(),events:()=>JSON.parse(JSON.stringify((ctx.dataLayer||[]).filter(x=>x.event).map(x=>x.event)))};
}
const blocked=(options)=>{const f=fixture(options);f.click('advertising');assert.equal(f.scripts.length,0);assert.match(f.nodes.get('state').textContent,/Blocked/);assert.equal(f.nodes.get('lead').disabled,true)};
for(const [name,options] of [['no session',{flag:'0'}],['unapproved URL',{approval:'wrong'}],['foreign host',{url:'https://example.test'+path}],['production host',{url:'https://awaedreal.sa'+path}],['private referrer',{referrer:'https://example.test/?email=synthetic%40example.test'}],['existing consent',{prior:'all'}],['framed document',{frame:true}],['fragment',{url:base+'#x'}],['malformed test ID',{mode:'snap',url:base+'?ScTestModeId=0500000000'}],['unknown query',{mode:'snap',url:base+snap+'&email=synthetic%40example.test'}],['click ID alone',{mode:'snap',url:base+'?ScCid='+b}]])test(name,()=>blocked(options));
test('decline without loading',()=>{const f=fixture();f.click('decline');assert.equal(f.scripts.length,0);assert.equal(f.sessionStorage.getItem(m.qaHarnessSessionKey),null)});
test('analytics only, then upgrade, once per event',()=>{const f=fixture();f.click('analytics');f.click('analytics');assert.equal(f.scripts.length,1);assert.deepEqual(f.events(),['gtm.js','awaed_analytics_ready','awaed_page_view']);assert.equal(f.nodes.get('lead').disabled,true);f.click('lead');assert.equal(f.events().length,3);f.click('advertising');f.click('advertising');assert.equal(f.scripts.length,1);for(const id of ['lead','whatsapp','phone']){f.click(id);f.click(id);assert.equal(f.nodes.get(id).disabled,true)}assert.deepEqual(f.events(),['gtm.js','awaed_analytics_ready','awaed_page_view','awaed_ads_ready','awaed_generate_lead','awaed_whatsapp_click','awaed_phone_click']);assert.equal(f.scripts[0].src,'https://www.googletagmanager.com/gtm.js?id='+m.qaHarnessContainer);assert.equal(f.scripts[0].referrerPolicy,'no-referrer')});
test('approved Snap query: neutral payload, no raw query in dataLayer',()=>{const f=fixture({mode:'snap',url:base+snap,referrer:'https://ads.snapchat.com/'});f.click('advertising');f.click('lead');assert.equal(f.scripts.length,1);const data=JSON.stringify(f.ctx.dataLayer);assert.ok(!data.includes(a));assert.ok(!data.includes(b));assert.ok(!data.includes('ScTestModeId'));assert.ok(!data.includes('ScCid'));assert.ok(data.includes(base));assert.deepEqual(f.events(),['gtm.js','awaed_analytics_ready','awaed_ads_ready','awaed_page_view','awaed_generate_lead'])});
test('withdraw clears QA keys, denies ads, reloads neutral path',()=>{const f=fixture({mode:'snap',url:base+snap});f.click('advertising');f.click('decline');f.click('lead');assert.equal(f.localStorage.getItem('awaed-analytics-consent'),'no');assert.equal(f.sessionStorage.getItem(m.qaHarnessSessionKey),null);assert.equal(f.sessionStorage.getItem(m.qaHarnessApprovalKey),null);assert.deepEqual(f.replaces,[base]);assert.equal(f.nodes.get('lead').disabled,true);assert.ok(!f.events().includes('awaed_generate_lead'))});
test('other-tab consent withdrawal',()=>{const f=fixture();f.click('advertising');f.localStorage.setItem('awaed-analytics-consent','no');f.listeners.storage({key:'awaed-analytics-consent'});assert.deepEqual(f.replaces,[base]);assert.equal(f.nodes.get('lead').disabled,true)});
test('pagehide clears session and own consent',()=>{const f=fixture();f.click('advertising');f.listeners.pagehide();assert.equal(f.localStorage.getItem('awaed-analytics-consent'),'no');assert.equal(f.sessionStorage.getItem(m.qaHarnessSessionKey),null)});

const tt="?tt_test_id=DCCAV3JC77U78T2B0C10_1796780000";
test("TikTok approved URL only, neutral synthetic payload",()=>{const f=fixture({mode:"tiktok",url:base+tt,referrer:"https://ads.tiktok.com/"});f.click("advertising");f.click("lead");f.click("lead");assert.equal(f.scripts.length,1);assert.deepEqual(f.events(),["gtm.js","awaed_analytics_ready","awaed_ads_ready","awaed_page_view","awaed_generate_lead"]);assert.ok(!JSON.stringify(f.ctx.dataLayer).includes("tt_test_id"));assert.ok(!JSON.stringify(f.ctx.dataLayer).includes("1796780000"));});
for(const [name,options] of [["TikTok approval mismatch",{mode:"tiktok",url:base+tt,approval:"clean"}],["TikTok wrong pixel",{mode:"tiktok",url:base+tt.replace("DCCAV3JC77U78T2B0C10","OTHERPIXEL")}],["TikTok unknown query",{mode:"tiktok",url:base+tt+"&x=1"}],["TikTok cross mode",{mode:"snap",url:base+tt}],["TikTok no session",{mode:"tiktok",url:base+tt,flag:"0"}]])test(name,()=>blocked(options));
