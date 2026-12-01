"use client";
export function PrintButton(){return <button className="rounded-lg bg-[#042A46] p-3 text-white print:hidden" onClick={()=>window.print()}>طباعة / حفظ PDF</button>;}
