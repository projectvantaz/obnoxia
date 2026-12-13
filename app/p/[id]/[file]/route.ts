import { getPaste } from "@/lib/kv";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function GET(
  _req: Request,
  { params }: { params: { id: string; file: string } }
) {
  // Accept /raw, /raw.lua, /raw.txt, /raw.<anything>
  if (!params.file.startsWith("raw")) {
    return new NextResponse("Not found", { status: 404, headers: CORS });
  }

  try {
    const paste = await getPaste(params.id);
    if (!paste) {
      return new NextResponse("Not found", { status: 404, headers: CORS });
    }
    return new NextResponse(paste.content, {
      status: 200,
      headers: {
        ...CORS,
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=60, s-maxage=60",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e: any) {
    return new NextResponse(e?.message ?? "server error", {
      status: 500,
      headers: CORS,
    });
  }
}