"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { adminSections, type AdminSection } from "@/lib/admin-navigation";

const icons: Record<AdminSection, string> = {
  complaints: "!",
  licenses: "✓",
  projects: "▤",
  interest: "◉",
  marketing: "↗",
  purchaseInterest: "◇",
  clients: "◎",
  resale: "↻",
  partnerships: "↔",
  openingInvitations: "✦",
  guestInvitations: "✉",
  pricing: "﷼",
  overview: "▦", plots: "▤", masterplan: "◇", media: "▣",
  content: "≡", inquiries: "✉", invitations: "✉", settings: "⚙", audit: "◷",
};

const sectionPaths: Partial<Record<AdminSection, string>> = {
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

export function AdminWorkspace({ section, email, signOut, children }: {
  section: AdminSection;
  email?: string;
  signOut: () => Promise<void>;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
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
    <div className="min-h-screen bg-[#F4F7FA] lg:flex" dir="rtl">
      <aside className={`border-b border-white/10 bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 lg:flex-col lg:border-b-0 ${collapsed ? "lg:w-20" : "lg:w-64"}`}>
        <div className="flex h-20 items-center justify-between gap-2 px-4">
          <Link href="/admin" aria-label="عوايد العقارية، لوحة الإدارة" className="flex min-w-0 items-center gap-3">
            <Image src="/awaed-logo.webp" alt="" width={550} height={699} unoptimized className="h-11 w-auto shrink-0 rounded-md bg-white p-1" />
            <span className={`text-lg font-bold ${collapsed ? "lg:sr-only" : ""}`}>عوايد العقارية</span>
          </Link>
          <button type="button" aria-controls="admin-navigation" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)} className="rounded-lg border border-white/30 px-3 py-2 text-sm lg:hidden">
            {mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
          </button>
        </div>
        <nav id="admin-navigation" aria-label="أقسام لوحة الإدارة" className={`${mobileOpen ? "block" : "hidden"} space-y-1 px-3 pb-4 lg:block lg:flex-1 lg:overflow-y-auto`}>
          {Object.entries(adminSections).filter(([id])=>id!=="licenses"||process.env.NEXT_PUBLIC_SITE_URL==="https://awaed-real-estate-preview.realdanger073.workers.dev").filter(([id])=>id!=="marketing"||(process.env.NEXT_PUBLIC_SITE_URL==="https://awaed-real-estate-preview.realdanger073.workers.dev"||process.env.NEXT_PUBLIC_SITE_URL==="https://awaedreal.sa"||(process.env.NODE_ENV==="development"&&process.env.NEXT_PUBLIC_SITE_URL==="http://127.0.0.1:13100"))).map(([id, title]) => (
            <Link key={id} href={sectionPaths[id as AdminSection] ?? `/admin?section=${id}`}
              onClick={() => setMobileOpen(false)} aria-current={section === id ? "page" : undefined}
              title={collapsed ? title : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium ${collapsed ? "lg:justify-center" : ""} ${section === id ? "bg-brass text-ink" : "text-white/85 hover:bg-white/10"}`}>
              <span aria-hidden="true" className="inline-grid w-5 shrink-0 place-items-center text-lg">{icons[id as AdminSection]}</span>
              <span className={collapsed ? "lg:sr-only" : ""}>{title}</span>
            </Link>
          ))}
          <Link href="/admin/sales" className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/85 hover:bg-white/10" title="عروض الأسعار"><span aria-hidden="true">﷼</span><span className={collapsed ? "lg:sr-only" : ""}>عروض الأسعار</span></Link>
        </nav>
        <button type="button" aria-label={collapsed ? "توسيع القائمة الجانبية" : "طي القائمة الجانبية"} aria-expanded={!collapsed} aria-controls="admin-navigation"
          onClick={() => setCollapsed(!collapsed)} className="m-3 hidden rounded-lg border border-white/20 px-2 py-2 text-sm text-white/85 hover:bg-white/10 lg:block">
          {collapsed ? "«" : "طي القائمة"}
        </button>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="border-b border-stone bg-white">
          <div className="mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-8">
            <div>
              <p className="text-xs font-medium text-ink-soft">لوحة تحكم الإدارة</p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{adminSections[section]}</h1>
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm">
              {email && <span dir="ltr" className="break-all text-ink-soft">{email}</span>}
              <Link href="/admin/mfa" className="rounded-lg border border-stone px-3 py-2 font-semibold hover:bg-stone">التحقق بخطوتين</Link>
              <form action={signOut}><button className="rounded-lg border border-stone px-3 py-2 font-semibold hover:bg-stone">تسجيل الخروج</button></form>
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[100rem] px-4 pb-12 pt-6 sm:px-8">
          <div role="status" aria-live="polite" className={saved ? "mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900" : "sr-only"}>{saved ? "تم حفظ التغييرات." : ""}</div>
          {children}
        </div>
      </main>
    </div>
  );
}
