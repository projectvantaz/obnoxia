import { NextResponse } from "next/server";
import { getPaste, savePaste } from "@/lib/kv";
import type { Paste } from "@/lib/types";

function genId(len = 8): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, token, title, content } = body ?? {};

    if (typeof content !== "string" || content.length === 0) {
      return NextResponse.json({ error: "content required" }, { status: 400 });
    }

    // Update existing paste
    if (typeof id === "string" && id.length > 0) {
      const existing = await getPaste(id);
      if (!existing) {
        return NextResponse.json({ error: "not found" }, { status: 404 });
      }
      if (existing.token !== token) {
        return NextResponse.json({ error: "forbidden" }, { status: 403 });
      }
      const updated: Paste = {
        ...existing,
        title: (title || existing.title).slice(0, 100),
        content,
        updatedAt: Date.now(),
      };
      await savePaste(updated);
      return NextResponse.json({ id: updated.id, token: updated.token });
    }

    // Create new paste
    const now = Date.now();
    const paste: Paste = {
      id: genId(8),
      token: genId(32),
      title: (title || "Untitled").slice(0, 100),
      content,
      createdAt: now,
      updatedAt: now,
    };
    await savePaste(paste);
    return NextResponse.json({ id: paste.id, token: paste.token });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "server error" },
      { status: 500 }
    );
  }
}