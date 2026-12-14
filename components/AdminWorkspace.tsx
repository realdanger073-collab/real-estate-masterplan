"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { adminSections, salesSections, type AdminSection } from "@/lib/admin-navigation";

const iconPaths: Record<AdminSection, string> = {
  overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  inquiries: "M3 5h18v14H3z M3 6l9 7 9-7",
  plots: "M3 21V8l9-5v18 M12 21h9V12l-9-4 M6 11h3 M6 15h3 M15 15h3 M15 18h3",
  quotes: "M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6",
  purchaseInterest: "M8 3h8v4H8z M8 5H5v16h14V5h-3 M9 14l2 2 4-5",
  partnerships: "M3 7l4-3 5 3 5-3 4 3-3 10-5 4-6-4z M7 9l3 3 4-4 4 4 M8 15l4 4",
  projects: "M3 7h18v14H3z M3 7l4-4h10l4 4 M12 7v14",
  masterplan: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15",
  media: "M3 4h18v16H3z M3 17l5-5 5 5 3-3 5 5 M15 8h1",
  pricing: "M4 4h16v16H4z M8 8h8 M8 12h2 M14 12h2 M8 16h2 M14 16h2",
  interest: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18 M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8",
  marketing: "M3 11h4l10-6v14l-10-6H3z M7 13l2 7h4 M20 8l2-2 M20 16l2 2",
  content: "M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h5",
  clients: "M12 3a4 4 0 1 0 0 8a4 4 0 0 0 0-8 M4 21v-2a8 8 0 0 1 16 0v2",
  resale: "M20 7H7l3-3 M7 7l3 3 M4 17h13l-3-3 M17 17l-3 3",
  openingInvitations: "M3 8h18v13H3z M3 8l9-5 9 5 M3 9l9 6 9-6",
  guestInvitations: "M3 6h18v13H3z M3 7l9 6 9-6",
  invitations: "M10 3a4 4 0 1 0 0 8a4 4 0 0 0 0-8 M3 21v-3a7 7 0 0 1 14 0v3 M19 8v8 M15 12h8",
  settings: "M12 3l3 3 4 1 2 4-2 4-4 1-3 3-3-3-4-1-2-4 2-4 4-1z M12 8a3 3 0 1 0 0 6a3 3 0 0 0 0-6",
  complaints: "M12 3l10 18H2z M12 9v5 M12 17h.01",
  licenses: "M5 3h14v13H5z M9 16l-1 5 4-2 4 2-1-5 M9 9l2 2 4-4",
  audit: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18 M12 7v5l3 2"
};
function WorkspaceIcon({ section }: {section:AdminSection}) {
  return <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round"><path d={iconPaths[section]} /></svg>;
}

const adminGroups: { label: string; items: AdminSection[] }[] = [
  {label: "مساحة العمل", items: ["overview", "inquiries", "purchaseInterest", "partnerships", "quotes", "clients", "resale"]},
  {label: "المشاريع والمخزون", items: ["projects", "plots", "masterplan", "pricing", "interest", "media"]},
  {label: "التسويق والمحتوى", items: ["marketing", "content", "openingInvitations", "guestInvitations"]},
  {label: "إدارة الشركة", items: ["invitations", "settings", "complaints", "licenses", "audit"]},
];
const sectionPaths: Partial<Record<AdminSection, string>> = {
  quotes: "/admin/sales",
  complaints: "/admin/complaints",
  licenses: "/admin/licenses",
  overview: "/admin",
  marketing: "/admin/campaigns",
  invitations: "/admin/invitations",
  guestInvitations: "/admin/guest-invitations",
  openingInvitations: "/admin/invitations/opening",
  purchaseInterest: "/admin/purchase-interest",
  partnerships: "/admin/partnerships",
  clients: "/admin/clients",
  resale: "/admin/resale",
};

export function AdminWorkspace({ section, email, signOut, children, isAdmin = true }: {
  section: AdminSection;
  email?: string;
  isAdmin?: boolean;
  signOut: () => Promise<void>;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const show = () => {
      setSaved(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setSaved(false), 5000);
    };
    const hide = () => {
      clearTimeout(timeout);
      setSaved(false);
    };
    window.addEventListener("awaed-admin-saved", show);
    window.addEventListener("awaed-admin-saving", hide);
    try {
      if (Date.now() - Number(sessionStorage.getItem("awaed-admin-saved-at")) < 5000) show();
    } catch { /* Storage may be disabled. */ }
    return () => {
      window.removeEventListener("awaed-admin-saved", show);
      window.removeEventListener("awaed-admin-saving", hide);
      clearTimeout(timeout);
    };
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-[#F3F6F8] text-[#042A46] lg:flex" dir="rtl">
      <aside className={`border-b border-white/10 bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 lg:flex-col lg:border-b-0 ${collapsed ? "lg:w-20" : "lg:w-60"}`}>
        <div className="flex h-16 items-center lg:h-20 justify-between gap-2 px-4">
          <Link href={isAdmin ? "/admin" : "/admin?section=inquiries"} aria-label="عوايد العقارية، لوحة الإدارة" className="flex min-w-0 items-center gap-3">
            <Image src="/awaed-logo.webp" alt="" width={550} height={699} unoptimized className="h-11 w-auto shrink-0 rounded-md bg-white p-1" />
            <span className={`text-base font-bold lg:text-lg ${collapsed ? "lg:sr-only" : ""}`}>عوايد العقارية</span>
          </Link>
          <button type="button" aria-controls="admin-navigation" aria-expanded={mobileOpen} disabled={!hydrated} onClick={() => setMobileOpen(open => !open)} className="rounded-lg border border-white/30 px-3 py-2 text-sm lg:hidden">
            {mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
          </button>
        </div>
        <nav id="admin-navigation" aria-label="أقسام لوحة الإدارة" className={`${mobileOpen ? "block" : "hidden"} space-y-1 px-3 pb-4 lg:block lg:flex-1 lg:overflow-y-auto`}>
          {(isAdmin ? adminGroups : [{label:"أدوات المبيعات",items:[...salesSections]}]).map(group => <div key={group.label} className="space-y-1 pb-3"><p className={`px-3 pt-2 pb-1 text-[10px] font-semibold text-white/60 ${collapsed ? "lg:sr-only" : ""}`}>{group.label}</p>{group.items.map(id => [id, adminSections[id]] as const).filter(([id])=>id!=="licenses"||process.env.NEXT_PUBLIC_SITE_URL==="https://awaed-real-estate-preview.realdanger073.workers.dev").filter(([id])=>id!=="marketing"||(process.env.NEXT_PUBLIC_SITE_URL==="https://awaed-real-estate-preview.realdanger073.workers.dev"||process.env.NEXT_PUBLIC_SITE_URL==="https://awaedreal.sa"||(process.env.NODE_ENV==="development"&&process.env.NEXT_PUBLIC_SITE_URL==="http://127.0.0.1:13100"))).map(([id, title]) => (
            <Link key={id} href={sectionPaths[id as AdminSection] ?? `/admin?section=${id}`}
              onClick={() => setMobileOpen(false)} aria-current={section === id ? "page" : undefined}
              title={collapsed ? title : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition-colors ${collapsed ? "lg:justify-center" : ""} ${section === id ? "bg-[#F7CE1C] text-[#042A46] shadow-sm" : "text-white/85 hover:bg-white/10"}`}>
              <WorkspaceIcon section={id} />
              <span className={collapsed ? "lg:sr-only" : ""}>{title}</span>
            </Link>
          ))}</div>)}
        </nav>
        <button type="button" aria-label={collapsed ? "توسيع القائمة الجانبية" : "طي القائمة الجانبية"} aria-expanded={!collapsed} aria-controls="admin-navigation"
          onClick={() => setCollapsed(!collapsed)} className="m-3 hidden rounded-lg border border-white/20 px-2 py-2 text-sm text-white/85 hover:bg-white/10 lg:block">
          {collapsed ? "«" : "طي القائمة"}
        </button>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="border-b border-[#DCE5EC] bg-white">
          <div className="mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-7 sm:py-4">
            <div>
              <p className="text-xs font-medium text-ink-soft">{isAdmin ? "لوحة تحكم الإدارة" : "مساحة عمل المبيعات"}</p>
              <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">{adminSections[section]}</h1>
            </div>
            <div className="flex w-full min-w-0 flex-wrap items-center gap-2 text-sm sm:w-auto sm:gap-3">
              {email && <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#DCE5EC] bg-[#F8FAFC] px-2.5 py-1.5"><span aria-hidden="true" className="grid size-7 shrink-0 place-items-center sm:size-8 rounded-lg bg-[#042A46] text-sm font-bold text-white">{email.slice(0,1).toUpperCase()}</span><div className="min-w-0"><span className="block text-[10px] font-semibold text-ink-soft">{isAdmin ? "مشرف النظام" : "موظف المبيعات"}</span><span dir="ltr" title={email} className="block max-w-[12rem] truncate text-xs font-medium sm:max-w-none">{email}</span></div></div>}
              {isAdmin && <Link href="/admin/mfa" className="rounded-lg border border-stone px-3 py-2 font-semibold hover:bg-stone">التحقق بخطوتين</Link>}
              <Link href="/admin/opening" className="rounded-lg border border-stone px-3 py-2 font-semibold">تسجيل زوار الافتتاح</Link>
              {isAdmin&&<Link href="/admin/activity" className="rounded-lg border border-stone px-3 py-2 font-semibold">نشاط الفريق</Link>}
              <form action={signOut}><button className="rounded-lg border border-stone px-3 py-2 font-semibold hover:bg-stone">تسجيل الخروج</button></form>
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[100rem] px-4 pb-10 pt-5 sm:px-7">
          <div role="status" aria-live="polite" className={saved ? "mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900" : "sr-only"}>{saved ? "تم حفظ التغييرات." : ""}</div>
          {children}
        </div>
      </main>
    </div>
  );
}
