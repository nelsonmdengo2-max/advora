export async function GET() {
  return Response.json({
    status: "ok",
    service: "advora-api",
    timestamp: new Date().toISOString()
  });
}
