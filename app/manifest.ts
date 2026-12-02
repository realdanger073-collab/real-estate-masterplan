import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "عوايد العقارية | Awaed Real Estate",
    short_name: "عوايد العقارية",
    description: "استعرض المخطط العقاري لعوايد العقارية ومرافقه.",
    start_url: "/ar",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#042A46",
    icons: [
      { src: "/awaed-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/awaed-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
    lang: "ar",
    dir: "rtl",
  };
}
