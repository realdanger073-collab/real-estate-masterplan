import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";
import { propertyIds } from "@/lib/property-selection";
import { toParcel } from "@/lib/public-plan";
import { isBashayer } from "@/lib/project-visibility";
import { isBashayerPublic } from "@/lib/projects";

export async function GET(request: Request) {
  const ids = propertyIds(new URL(request.url).searchParams.getAll("id").slice(0, 200));
  const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
  if (!ids.length) return NextResponse.json([], { headers });
  try {
    const supabase = createPublicClient();
    const columns = "id,title,plot_number,block_number,area_m2,price,status,geometry";
    const query = (fields: string) => supabase.from("plots").select(fields).eq("is_published", true).eq("is_demo", false).in("id", ids);
    let result = await query(columns + ",project_key");
    if (result.error?.code === "42703") result = await query(columns);
    if (result.error) return NextResponse.json(null, { status: 503, headers });
    const parcels = result.data.map((row) => toParcel(row as unknown as Parameters<typeof toParcel>[0]));
    const showBashayer = parcels.some(parcel => isBashayer(parcel.project_key)) && await isBashayerPublic();
    return NextResponse.json(parcels.filter(parcel => showBashayer || !isBashayer(parcel.project_key)).map((parcel) => {
      const { id, title, plot_number, block_number, project_key, area_m2, price, status, metadata } = parcel;
      return { id, title, plot_number, block_number, project_key, area_m2, price, status, metadata };
    }), { headers });
  } catch {
    return NextResponse.json(null, { status: 503, headers });
  }
}
