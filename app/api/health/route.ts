export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(
    { status: "ok", service: "waleed-masterplan" },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
