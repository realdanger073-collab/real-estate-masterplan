import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
const source=await readFile(new URL('../../lib/preview-tracking-harness.ts',import.meta.url),'utf8');
const m=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64'));
const origin=m.qaHarnessOrigin,path=m.qaHarnessPath,base=origin+path;
const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
const ok=(url)=>m.qaHarnessMode(url,origin,'1');
for(const [name,url,expected] of [
 ['clean URL',base,'clean'],['snap test ID',base+'?ScTestModeId='+a,'snap'],['snap pair',base+'?ScTestModeId='+a+'&ScCid='+b,'snap'],['reverse order',base+'?ScCid='+b+'&ScTestModeId='+a,'snap'],
 ['click ID alone',base+'?ScCid='+b,null],['duplicate test ID',base+'?ScTestModeId='+a+'&ScTestModeId='+b,null],['duplicate click ID',base+'?ScTestModeId='+a+'&ScCid='+b+'&ScCid='+b,null],['email',base+'?email=synthetic%40example.test',null],['mixed PII',base+'?ScTestModeId='+a+'&email=synthetic%40example.test',null],['phone',base+'?ScTestModeId=0500000000',null],['arbitrary opaque value',base+'?ScTestModeId=garbage',null],['encoded key',base+'?%53cTestModeId='+a,null],['encoded value',base+'?ScTestModeId='+a.replace('-','%2D'),null],['fragment',base+'#synthetic',null],['credentials',origin.replace('https://','https://fake:fake@')+path,null],['foreign host','https://example.test'+path,null],['host suffix',origin+'.example.test'+path,null],['other port',origin+':8443'+path,null],['customer route',origin+'/en/services?ScTestModeId='+a,null],['admin route',origin+'/admin?ScTestModeId='+a,null],['debug param',base+'?_dbg=1',null],['oversize',base+'?ScTestModeId='+a+'A'.repeat(600),null]
])test(name,()=>assert.equal(ok(url),expected));
test('build and runtime exact preview origin and explicit flag',()=>{
 for(const [build,flag] of [[origin,'0'],[origin,undefined],['https://awaedreal.sa','1'],['https://www.awaedreal.sa','1'],[undefined,'1']])assert.equal(m.qaHarnessMode(base,build,flag),null);
 assert.equal(m.qaHarnessMode('https://awaedreal.sa'+path,origin,'1'),null);
});
test('HTML is static, synthetic and contains only the QA container',()=>{
 for(const mode of ['clean','snap','tiktok']){const html=m.qaHarnessHtml(mode);assert.ok(html.includes('GTM-TPVF7CTZ'));assert.ok(!html.includes('GTM-M92HQPB5'));assert.ok(!html.includes('G-FWXGXGRSR0'));assert.ok(!html.includes(a));assert.ok(!html.includes(b));assert.ok(!/<(?:input|textarea|form|iframe)\b/i.test(html));assert.ok(!html.includes('tel:'));assert.ok(!html.includes('wa.me'));}
});

const tt="?tt_test_id=DCCAV3JC77U78T2B0C10_1796780000";
for(const [name,url,expected] of [
 ["TikTok official query shape",base+tt,"tiktok"],
 ["TikTok wrong pixel",base+"?tt_test_id=OTHERPIXEL_1796780000",null],
 ["TikTok wrong timestamp",base+"?tt_test_id=DCCAV3JC77U78T2B0C10_123",null],
 ["TikTok duplicate",base+tt+"&tt_test_id=DCCAV3JC77U78T2B0C10_1796780000",null],
 ["TikTok mixed Snap",base+tt+"&ScTestModeId="+a,null],
 ["TikTok encoded",base+tt.replace("_","%5F"),null],
 ["TikTok PII",base+tt+"&email=synthetic%40example.test",null],
 ["TikTok fragment",base+tt+"#x",null],
 ["TikTok production","https://awaedreal.sa"+path+tt,null],
 ["TikTok customer route",origin+"/en/services"+tt,null],
])test(name,()=>assert.equal(ok(url),expected));
test("TikTok test value not reflected into HTML",()=>assert.ok(!m.qaHarnessHtml("tiktok").includes("1796780000")));
