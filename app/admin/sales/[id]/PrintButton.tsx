"use client";
import {useState} from "react";
export function PrintButton(){
 const [help,setHelp]=useState(false);
 const [message,setMessage]=useState("");
 async function share(file:File){
  try{
   if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:"عرض سعر عوايد"});setMessage("");}
   else setMessage("المشاركة المباشرة غير مدعومة هنا. أرسل ملف PDF المحفوظ من تطبيق المشاركة.");
  }catch(e){if(!(e instanceof Error&&e.name==="AbortError"))setMessage("تعذرت المشاركة. يمكنك إرسال الملف يدويًا.");}
 }
 return <div className="space-y-2 print:hidden"><div className="flex flex-wrap gap-2"><button className="rounded-lg bg-[#042A46] p-3 text-white" onClick={()=>window.print()}>طباعة / حفظ PDF</button><button className="rounded-lg border p-3" onClick={()=>setHelp(!help)} aria-expanded={help}>مشاركة PDF</button></div>{help&&<div className="space-y-2 rounded-lg border p-3"><p>احفظ العرض بصيغة PDF أولاً، ثم اختر الملف المحفوظ لمشاركته مع العميل. رابط الإدارة خاص بالموظفين.</p><input type="file" accept="application/pdf,.pdf" aria-label="اختيار ملف عرض السعر PDF" onChange={e=>{const file=e.target.files?.[0];if(file){if(file.type!=="application/pdf"&&!file.name.toLowerCase().endsWith(".pdf")){setMessage("اختر ملف PDF فقط.");return;}void share(file);}e.target.value="";}}/><p role="status">{message}</p></div>}</div>;
}
