"use client";

import { useRef, useState } from "react";
import qrcode from "qrcode-generator";
import { PrintProperty } from "@/components/PrintProperty";
import type { DohaPlot } from "@/lib/doha-residential";

const formats = [
  { name: "إنستغرام وواتساب", width: 1080, height: 1080 },
  { name: "منشور عمودي", width: 1080, height: 1350 },
  { name: "ستوري وسناب", width: 1080, height: 1920 },
  { name: "بطاقة أفقية", width: 1200, height: 628 },
];

export function DohaMarketingCard({ origin, whatsapp, plots }: { origin: string; whatsapp: string | null; plots: DohaPlot[] }) {
  const [number, setNumber] = useState(1);
  const [format, setFormat] = useState(0);
  const [error, setError] = useState(false);
  const [working, setWorking] = useState(false);
  const logo = useRef<HTMLImageElement>(null);
  const reference = useRef<HTMLImageElement>(null);
  const row = plots[number - 1];
  const permalink = origin + "/ar/projects/doha-hills?plot=" + row.number;
  const qr = qrcode(0, "M"); qr.addData(permalink); qr.make();
  const fmt = (number: number) => number.toLocaleString("ar-SA", { maximumFractionDigits: 2 });
  const facts = [
    "المساحة    " + fmt(row.area) + " م²",
    "سعر المتر    " + fmt(row.rate) + " ر.س",
    "الإجمالي المبدئي    " + fmt(row.priceHalalas / 100) + " ر.س",
  ];
  const phone = whatsapp?.replace(/[\s-]/g, "");
  const contact = phone && /^\+?[1-9][0-9]{7,14}$/.test(phone) ? phone : null;
  async function download() {
    setWorking(true); setError(false);
    try {
      const brand = logo.current, plan = reference.current;
      if (!brand || !plan) throw new Error();
      await Promise.all([brand.decode(),plan.decode(),document.fonts.ready]);
      const {width,height} = formats[format];
      const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error();
      const unit = Math.min(width / 1080, height / 900);
      const pad = width * .06;
      ctx.fillStyle = "#042A46";ctx.fillRect(0,0,width,height);
      ctx.fillStyle = "#F7CE1C";ctx.fillRect(0,0,width,9);
      ctx.fillStyle = "#FFFFFF";ctx.fillRect(pad,pad,128*unit,125*unit);
      const logoScale=Math.min(115/brand.naturalWidth,110/brand.naturalHeight)*unit;
      ctx.drawImage(brand,pad+(128*unit-brand.naturalWidth*logoScale)/2,pad+(125*unit-brand.naturalHeight*logoScale)/2,brand.naturalWidth*logoScale,brand.naturalHeight*logoScale);
      const mapHeight = Math.min(height * .38, height - 490 * unit);
      const mapY = pad + 145 * unit;
      ctx.fillStyle = "#fff";ctx.fillRect(pad,mapY,width-2*pad,mapHeight);
      const fit=Math.min((width-2*pad)/plan.naturalWidth,mapHeight/plan.naturalHeight);
      ctx.drawImage(plan,(width-plan.naturalWidth*fit)/2,mapY+(mapHeight-plan.naturalHeight*fit)/2,plan.naturalWidth*fit,plan.naturalHeight*fit);
      ctx.fillStyle = "#FFFFFF";ctx.textAlign = "right";ctx.direction = "rtl";
      ctx.font = `bold ${40*unit}px system-ui`;
      ctx.fillText(`الدوحة هيلز · القطعة ${row.number}`,width-pad,pad+50*unit);
      ctx.font = `${27*unit}px system-ui`;ctx.fillText("البلوك " + row.block,width-pad,pad+95*unit);
      const base = mapY + mapHeight + 54 * unit;
      facts.forEach((line,index)=>ctx.fillText(line,width-pad,base+index*43*unit));
      ctx.fillStyle = "#F7CE1C";ctx.fillText("أسعار أولية · مخطط غير معتمد مساحيًا",width-pad,height-pad-12*unit);
      if(contact){ctx.fillStyle="#fff";ctx.fillText("واتساب " + contact,width-pad,height-pad-51*unit);}
      const modules = qr.getModuleCount(), dots = Math.max(2,Math.floor(135*unit/(modules+8)));
      const x = Math.round(pad), y = Math.round(base-26*unit);
      ctx.fillStyle="#fff";ctx.fillRect(x,y,(modules+8)*dots,(modules+8)*dots);
      ctx.fillStyle="#042A46";for(let r=0;r<modules;r++)for(let c=0;c<modules;c++)if(qr.isDark(r,c))ctx.fillRect(x+(c+4)*dots,y+(r+4)*dots,dots,dots);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error();
      const url = URL.createObjectURL(blob);const link = document.createElement("a");
      link.href=url;link.download=`awaed-doha-${row.number}-${width}x${height}.png`;link.click();
      window.setTimeout(()=>URL.revokeObjectURL(url),1000);
    } catch { setError(true); } finally { setWorking(false); }
  }
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-3 print:hidden">
      <label>القطعة <select className="rounded border p-2" value={number} onChange={(e)=>setNumber(Number(e.target.value))}>{plots.map((plot)=><option key={plot.number}>{plot.number}</option>)}</select></label>
      <label>المقاس <select className="rounded border p-2" value={format} onChange={(e)=>setFormat(Number(e.target.value))}>{formats.map((item,i)=><option key={item.name} value={i}>{item.name} · {item.width}×{item.height}</option>)}</select></label>
      <button type="button" disabled={working} onClick={download} className="rounded bg-ink px-4 py-2 text-white">{working ? "جارٍ التجهيز…" : "تنزيل PNG"}</button>
      <PrintProperty ar />
      {error && <p role="alert">تعذر تنزيل البطاقة.</p>}
    </div>
    <article className="doha-print-card mx-auto max-w-3xl space-y-4 rounded-2xl border border-stone bg-white p-5">
      <header className="flex items-center gap-4 border-b-4 border-brass pb-3"><img ref={logo} src="/awaed-logo.webp" width={55} height={70} alt="عوايد العقارية" /><h2 className="text-xl font-bold">الدوحة هيلز · القطعة {row.number} · البلوك {row.block}</h2></header>
      <img ref={reference} src="/doha-residential-reference.webp" alt="الصورة المرجعية لمخطط الدوحة هيلز" className="mx-auto max-h-80 max-w-full object-contain" />
      {facts.map((line)=><p className="font-semibold" key={line}>{line}</p>)}
      <p>أسعار أولية ومخطط غير معتمد مساحيًا. تخضع القطعة للمراجعة.</p>
      {contact && <p>واتساب <bdi>{contact}</bdi></p>}
      <img src={qr.createDataURL(3,12)} alt="رمز QR للقطعة في المعاينة" width="112" height="112" />
    </article>
    <style>{`@media print { body * { visibility:hidden } .doha-print-card,.doha-print-card * { visibility:visible } .doha-print-card { position:absolute; inset:0; border:0 } }`}</style>
  </div>;
}
