import {createCipheriv,createDecipheriv,randomBytes,scryptSync,createHash} from "node:crypto";
import {readFileSync,writeFileSync,statSync,realpathSync,existsSync} from "node:fs";
import {resolve,dirname,relative,isAbsolute,join} from "node:path";
import {fileURLToPath} from "node:url";
const MAGIC=Buffer.from("AWAEDBK1");
const MAX=256*1024*1024;
const HEADER=36, TAG=16;
const derive=(pass,salt)=>scryptSync(pass,salt,32,{N:32768,r:8,p:1,maxmem:64*1024*1024});
const hash=b=>createHash("sha256").update(b).digest("hex");
function requirePass(pass){if(typeof pass!=="string"||pass.length<20)throw Error("Use a passphrase of at least 20 characters.");}
export function seal(data,pass){
 requirePass(pass);if(data.length===0||data.length>MAX)throw Error("Empty or oversized export.");
 const salt=randomBytes(16),iv=randomBytes(12),header=Buffer.concat([MAGIC,salt,iv]),key=derive(pass,salt);
 try{const c=createCipheriv("aes-256-gcm",key,iv);c.setAAD(header);return Buffer.concat([header,c.update(data),c.final(),c.getAuthTag()]);}finally{key.fill(0)}
}
export function unseal(data,pass){
 requirePass(pass);if(data.length<=HEADER+TAG||data.length>MAX+HEADER+TAG||!data.subarray(0,8).equals(MAGIC))throw Error("Invalid backup format or size.");
 const header=data.subarray(0,HEADER),key=derive(pass,header.subarray(8,24));
 try{const d=createDecipheriv("aes-256-gcm",key,header.subarray(24));d.setAAD(header);d.setAuthTag(data.subarray(-TAG));return Buffer.concat([d.update(data.subarray(HEADER,-TAG)),d.final()]);}finally{key.fill(0)}
}
function within(base,file){const r=relative(base,file);return r!==""&&!r.startsWith("..")&&!isAbsolute(r)}
function main(){
 const [mode,input,output]=process.argv.slice(2);
 if(!["encrypt","verify","decrypt"].includes(mode)||!input||(mode!=="verify"&&!output))throw Error("Usage: encrypt INPUT OUTPUT | verify INPUT | decrypt INPUT OUTPUT");
 if(!process.env.LOCALAPPDATA)throw Error("Use the approved Windows private backup directory.");
 const base=realpathSync(join(process.env.LOCALAPPDATA,"Awaed","Backups"));
 const src=realpathSync(resolve(input));if(!within(base,src)||!statSync(src).isFile())throw Error("Input must be a file in the private backup directory.");
 let dst;if(output){dst=join(realpathSync(dirname(resolve(output))),resolve(output).split(/[\\/]/).pop());if(!within(base,dst)||existsSync(dst))throw Error("Output must be new and in the private backup directory.");}
 if(mode==="encrypt"&&!dst.endsWith(".awaed.enc"))throw Error("Encrypted output must end in .awaed.enc");
 if(mode!=="encrypt"&&!src.endsWith(".awaed.enc"))throw Error("Expected .awaed.enc input.");
 if(mode==="decrypt"&&dst.endsWith(".awaed.enc"))throw Error("Choose a separate plaintext recovery filename.");
 if(statSync(src).size>MAX+HEADER+TAG)throw Error("Export exceeds 256 MiB; use an approved streaming backup method.");
 const pass=readFileSync(0,"utf8").replace(/\r?\n$/,"");
 const data=readFileSync(src);let plain,encrypted;
 try{
  if(mode==="encrypt"){encrypted=seal(data,pass);plain=unseal(encrypted,pass);if(!plain.equals(data))throw Error("Round-trip verification failed");writeFileSync(dst,encrypted,{flag:"wx",mode:0o600});console.log(JSON.stringify({verified:true,encryptedBytes:encrypted.length,sha256:hash(encrypted)}));}
  else{plain=unseal(data,pass);if(mode==="decrypt")writeFileSync(dst,plain,{flag:"wx",mode:0o600});console.log(JSON.stringify({verified:true,encryptedBytes:data.length,sha256:hash(data)}));}
 }finally{data.fill(0);plain?.fill(0);encrypted?.fill(0)}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{main()}catch(e){console.error("Backup operation failed: "+e.message);process.exitCode=1}}
