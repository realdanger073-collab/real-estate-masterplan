import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "عوائد | Awaed Real Estate",
    short_name: "عوائد",
    description: "استعرض المخطط العقاري لعوائد ومرافقه.",
    start_url: "/ar",
    display: "standalone",
    background_color: "#f3f5f2",
    theme_color: "#0e2a2b",
    lang: "ar",
    dir: "rtl",
  };
}
