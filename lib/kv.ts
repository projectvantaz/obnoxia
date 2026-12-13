import { kv } from "@vercel/kv";
import type { Paste } from "./types";

const PREFIX = "rawedits:paste:";
const MAX_CONTENT = 200_000;

function ensureKV() {
  if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) {
    throw new Error(
      "Vercel KV is not configured. Add a KV store from the Vercel dashboard (Storage → KV)."
    );
  }
}

export async function savePaste(p: Paste): Promise<Paste> {
  ensureKV();
  if (p.content.length > MAX_CONTENT) {
    throw new Error(`Content too large (max ${MAX_CONTENT} chars).`);
  }
  await kv.set(PREFIX + p.id, p);
  return p;
}

export async function getPaste(id: string): Promise<Paste | null> {
  ensureKV();
  if (!id || typeof id !== "string") return null;
  const p = await kv.get<Paste>(PREFIX + id);
  return p ?? null;
}

export async function deletePaste(id: string): Promise<void> {
  ensureKV();
  await kv.del(PREFIX + id);
}