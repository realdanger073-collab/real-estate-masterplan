export const metadata = {
  title: "لوحة الإدارة",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div lang="ar" dir="rtl" className="min-h-screen">{children}</div>;
}
