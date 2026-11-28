import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "مخطط وليد | Waleed Masterplan",
    short_name: "مخطط وليد",
    description: "استعرض مخطط توزيع القطع ومعلومات المشروع.",
    start_url: "/ar",
    display: "standalone",
    background_color: "#f3f5f2",
    theme_color: "#0e2a2b",
    lang: "ar",
    dir: "rtl",
  };
}
