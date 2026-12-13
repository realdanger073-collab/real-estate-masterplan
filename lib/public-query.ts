// Same-origin public navigation only. Never reuse this helper on auth callbacks or external links.
export function appendPublicQuery(path:string,query:Record<string,string|string[]|undefined>|URLSearchParams){
 const p=query instanceof URLSearchParams?new URLSearchParams(query):new URLSearchParams();
 if(!(query instanceof URLSearchParams))for(const [key,value] of Object.entries(query)){for(const v of Array.isArray(value)?value:typeof value==="string"?[value]:[])p.append(key,v);}
 const search=p.toString();return path+(search?"?"+search:"");
}
