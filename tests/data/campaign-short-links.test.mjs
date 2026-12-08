import test from "node:test";
import assert from "node:assert/strict";
import {resolveCampaignAlias,campaignPublicPath} from "../../lib/campaign-short-links.ts";
test("13 unique short aliases round trip",()=>{const codes=["qx1","vt2","nk3","rz4","wp5","jm6","hf7","yc8","gb9","lx0","ds1","pk2","mn3"];const targets=codes.map(resolveCampaignAlias);assert.equal(new Set(targets).size,13);for(const a of codes){assert.match(a,/^[a-z]{2}[0-9]$/);assert.match(resolveCampaignAlias(a),/^[a-f0-9]{16}$/);assert.equal(campaignPublicPath(resolveCampaignAlias(a)),"/"+a);}assert.equal(resolveCampaignAlias("__proto__"),undefined);assert.equal(resolveCampaignAlias("zz9"),undefined);assert.equal(campaignPublicPath("abcdef0123456789"),"/r/abcdef0123456789");});
