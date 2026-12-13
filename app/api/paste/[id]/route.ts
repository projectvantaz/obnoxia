import { NextResponse } from "next/server";
import { getPaste } from "@/lib/kv";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const paste = await getPaste(params.id);
    if (!paste) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    // Do not leak the edit token over the view endpoint.
    return NextResponse.json({
      id: paste.id,
      title: paste.title,
      content: paste.content,
      createdAt: paste.createdAt,
      updatedAt: paste.updatedAt,
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "server error" },
      { status: 500 }
    );
  }
}