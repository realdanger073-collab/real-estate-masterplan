// Stable public aliases; no names, pricing or private credentials.
const aliases: Readonly<Record<string,string>> = {
  "qx1": "568e99157cd54b6b",
  "vt2": "8b25a93a90164646",
  "nk3": "14ab24014b5f4577",
  "rz4": "ef10532cf9564cfd",
  "wp5": "defd47955fcb4b6c",
  "jm6": "bc00e0402ec34d40",
  "hf7": "66f8c2bd620a48eb",
  "yc8": "0761be29389d4305",
  "gb9": "c26e7e7d0c1f4885",
  "lx0": "69dc68f75b074254",
  "ds1": "c24fc118550d4b28",
  "pk2": "476e45d4f6284da6",
  "mn3": "b4dcf83ae77a4bf9"
};
export function resolveCampaignAlias(alias:string):string|undefined { return Object.hasOwn(aliases,alias)?aliases[alias]:undefined; }
export function campaignPublicPath(code:string):string { const alias=Object.keys(aliases).find(a=>aliases[a]===code);return alias?"/"+alias:"/r/"+code; }
