export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(
    { status: "ok", service: "awaed-real-estate" },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
