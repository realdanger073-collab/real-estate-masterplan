import test from 'node:test';
import assert from 'node:assert/strict';
import { isAwaedPreview, isAwaedPublicPlanEnabled } from '../../lib/preview-site.ts';
test('official public maps enabled only on approved production origin and database, private review stays isolated',()=>{
  const names=['NEXT_PUBLIC_SITE_URL','NEXT_PUBLIC_SUPABASE_URL','NODE_ENV','AWAED_LOCAL_CAD_PREVIEW'];
  const old=Object.fromEntries(names.map(k=>[k,process.env[k]]));
  try {
    process.env.NODE_ENV='production';
    process.env.NEXT_PUBLIC_SITE_URL='https://awaedreal.sa';
    process.env.NEXT_PUBLIC_SUPABASE_URL='https://vactyvjgpemngcjnzadr.supabase.co';
    assert.equal(isAwaedPublicPlanEnabled(),true);
    assert.equal(isAwaedPreview(),false);
    process.env.NEXT_PUBLIC_SUPABASE_URL='https://kjajmbhuntdouhockaao.supabase.co';
    assert.equal(isAwaedPublicPlanEnabled(),false);
    process.env.NEXT_PUBLIC_SITE_URL='https://awaed-real-estate-preview.realdanger073.workers.dev';
    assert.equal(isAwaedPublicPlanEnabled(),true);
    assert.equal(isAwaedPreview(),true);
    process.env.NEXT_PUBLIC_SITE_URL='https://unknown.example';
    assert.equal(isAwaedPublicPlanEnabled(),false);
  } finally {
    for(const k of names) {if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}
  }
});
