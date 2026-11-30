import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "عوايد | Awaed Real Estate",
    short_name: "عوايد",
    description: "استعرض المخطط العقاري لعوايد ومرافقه.",
    start_url: "/ar",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#042A46",
    lang: "ar",
    dir: "rtl",
  };
}
