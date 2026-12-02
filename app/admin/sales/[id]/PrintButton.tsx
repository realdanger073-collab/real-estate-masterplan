"use client";
import {useEffect,useState} from "react";
export function PrintButton({phone,customer}:{phone?:string;customer?:string}){
 const digits=(phone??"").replace(/\D/g,"");
 const number=/^05\d{8}$/.test(digits)?"966"+digits.slice(1):digits.startsWith("00")?digits.slice(2):digits;
 const title="عرض سعر عوايد العقارية";
 const body=`السلام عليكم ${customer??""}، مرفق عرض السعر من شركة عوايد العقارية.`;
 const whatsapp=/^[1-9]\d{7,14}$/.test(number)?`https://wa.me/${number}?text=${encodeURIComponent(body)}`:null;
 const [file,setFile]=useState<File|null>(null);
 const [message,setMessage]=useState("");
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{let active=true;async function prepare(){try{
 const sheet=document.querySelector<HTMLElement>(".quote-sheet");if(!sheet)throw new Error("Missing quote");
 await document.fonts.ready;
 const [{default:render},{jsPDF}]=await Promise.all([import("html2canvas-pro"),import("jspdf")]);
 const canvas=await render(sheet,{scale:2,backgroundColor:"#ffffff",windowWidth:1000,onclone:doc=>{const el=doc.querySelector<HTMLElement>(".quote-sheet");if(!el)return;el.style.width="740px";el.style.maxWidth="none";el.style.padding="20px";const compact=el.querySelector<HTMLElement>(".quote-items-compact");if(compact)compact.style.gridTemplateColumns="1fr 1fr";el.querySelectorAll<HTMLElement>('[class~="print:hidden"]').forEach(x=>x.style.display="none");}});
 const pdf=new jsPDF({orientation:"portrait",unit:"mm",format:"a4"});const ratio=Math.min(192/canvas.width,279/canvas.height);const w=canvas.width*ratio,h=canvas.height*ratio;
 pdf.addImage(canvas.toDataURL("image/png"),"PNG",(210-w)/2,9,w,h);
 if(active){setFile(new File([pdf.output("blob")],"Awaed-Quotation.pdf",{type:"application/pdf"}));setMessage("");}
 }catch{if(active)setMessage("تعذر تجهيز الملف. أعد المحاولة أو استخدم الطباعة.");}}void prepare();return()=>{active=false;};},[attempt]);
 function download(){if(!file)return;const url=URL.createObjectURL(file);const a=document.createElement("a");a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 async function share(channel:"whatsapp"|"email"){if(!file)return;try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title,text:body});}else{download();if(channel==="email"){window.location.href="mailto:?subject="+encodeURIComponent(title)+"&body="+encodeURIComponent(body);setMessage("أرفق ملف PDF الذي تم تنزيله في رسالة البريد.");}else{if(whatsapp)window.open(whatsapp,"_blank","noopener,noreferrer");setMessage("أرفق ملف PDF الذي تم تنزيله في محادثة واتساب.");}}}catch(e){if(!(e instanceof Error&&e.name==="AbortError"))setMessage("تعذرت المشاركة. نزّل الملف وأرفقه يدويًا.");}}
 return <div className="space-y-2 print:hidden"><div className="flex flex-wrap gap-2"><button className="rounded-lg bg-[#042A46] p-3 text-white" onClick={()=>window.print()}>طباعة</button><button disabled={!file} className="rounded-lg border p-3 disabled:opacity-50" onClick={download}>تنزيل PDF</button><button disabled={!file} className="rounded-lg bg-[#16734A] p-3 text-white disabled:opacity-50" onClick={()=>void share("whatsapp")}>{file?"مشاركة عرض السعر PDF عبر واتساب":"جاري تجهيز PDF..."}</button><button disabled={!file} className="rounded-lg border p-3 disabled:opacity-50" onClick={()=>void share("email")}>إرسال عبر البريد الإلكتروني</button>{whatsapp&&<a href={whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-lg border p-3">فتح محادثة العميل</a>}{!file&&message&&<button onClick={()=>{setMessage("");setAttempt(x=>x+1);}}>إعادة المحاولة</button>}</div><p className="text-sm">اختر واتساب أو تطبيق البريد من نافذة المشاركة ثم حدد المستلم. فتح المحادثة وحده لا يرفق الملف.</p><p role="status">{message}</p></div>;
}
