"use client";
import { salesWhatsAppUrl } from "@/lib/sales-contacts";
import {useEffect,useState} from "react";
export function PrintButton({phone,customer,email}:{phone?:string;customer?:string;email?:string}){
 const recipient = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? encodeURIComponent(email).replace("%40", "@") : "";
 const title="عرض سعر عوايد العقارية";
 const body=`السلام عليكم ${customer??""}، مرفق عرض السعر من شركة عوايد العقارية.`;
 const whatsapp = salesWhatsAppUrl(phone ?? "", body);
 const emailDraft = `mailto:${recipient}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
 const [file,setFile]=useState<File|null>(null);
 const [message,setMessage]=useState("");
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{let active=true;async function prepare(){try{
 const sheet=document.querySelector<HTMLElement>(".quote-sheet");if(!sheet)throw new Error("Missing quote");
 await document.fonts.ready;
 const [{default:render},{jsPDF}]=await Promise.all([import("html2canvas-pro"),import("jspdf")]);
 const canvas = await render(sheet, {
   scale: 2, useCORS: true, imageTimeout: 5000, backgroundColor: "#ffffff", windowWidth: 1000,
   onclone: (doc) => {
     const styles = doc.createElement("style");
     styles.textContent = `
       .quote-sheet { width: 740px; max-width: none; padding: 20px; }
       .quote-sheet [class~="print:hidden"] { display: none; }
       .quote-sheet .quote-customer { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 14px; }
       .quote-sheet .quote-customer > * { margin: 0; }
       .quote-sheet .quote-customer h3 { grid-column: 1 / -1; }
       .quote-sheet .quote-items-compact { grid-template-columns: repeat(2, minmax(0, 1fr)); }
       .quote-sheet .quote-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px; }
       .quote-sheet .quote-item a { flex: none; text-align: center; }
       .quote-sheet .quote-item svg { width: 64px; height: 64px; margin: auto; }
       .quote-sheet .quote-items-compact .quote-item img { width: 48px; height: 36px; }
     `;
     doc.head.appendChild(styles);
   },
 });
 const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
 const ratio = Math.min(192 / canvas.width, 279 / canvas.height);
 const w = canvas.width * ratio, h = canvas.height * ratio;
 pdf.addImage(canvas.toDataURL("image/png"), "PNG", (210 - w) / 2, 9, w, h, undefined, "FAST");
 if(active){setFile(new File([pdf.output("blob")],"Awaed-Quotation.pdf",{type:"application/pdf"}));setMessage("");}
 }catch{if(active)setMessage("تعذر تجهيز الملف. أعد المحاولة أو استخدم الطباعة.");}}void prepare();return()=>{active=false;};},[attempt]);
 function download(){if(!file)return;const url=URL.createObjectURL(file);const a=document.createElement("a");a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 async function share(channel:"whatsapp"|"email"){if(!file)return;try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title,text:body});}else{download();if(channel==="email"){window.location.href=emailDraft;setMessage("أرفق ملف PDF الذي تم تنزيله في رسالة البريد.");}else{if(whatsapp)window.open(whatsapp,"_blank","noopener,noreferrer");setMessage("أرفق ملف PDF الذي تم تنزيله في محادثة واتساب.");}}}catch(e){if(!(e instanceof Error&&e.name==="AbortError"))setMessage("تعذرت المشاركة. نزّل الملف وأرفقه يدويًا.");}}
 return <div className="space-y-2 print:hidden"><div className="flex flex-wrap gap-2"><button className="rounded-lg bg-[#042A46] p-3 text-white" onClick={()=>window.print()}>طباعة</button><button disabled={!file} className="rounded-lg border p-3 disabled:opacity-50" onClick={download}>تنزيل PDF</button><button disabled={!file} className="rounded-lg bg-[#16734A] p-3 text-white disabled:opacity-50" onClick={()=>void share("whatsapp")}>{file?"مشاركة عرض السعر عبر واتساب":"جارٍ تجهيز ملف PDF…"}</button><button disabled={!file} className="rounded-lg border p-3 disabled:opacity-50" onClick={()=>void share("email")}>إرسال عبر البريد الإلكتروني</button>{recipient&&<a href={emailDraft} className="rounded-lg border p-3">فتح مسودة البريد</a>}{whatsapp&&<a href={whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-lg border p-3">فتح محادثة العميل</a>}{!file&&message&&<button onClick={()=>{setMessage("");setAttempt(x=>x+1);}}>إعادة المحاولة</button>}</div><p className="text-sm">اختر واتساب أو تطبيق البريد من نافذة المشاركة ثم حدد المستلم. فتح المحادثة وحده لا يرفق الملف.</p><p role="status">{message}</p></div>;
}
