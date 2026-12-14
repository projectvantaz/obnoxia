import { Redis } from "@upstash/redis";
import type { Paste } from "./types";

const PREFIX = "rawedits:paste:";
const MAX_CONTENT = 200_000;

// Vercel's Upstash integration provides these names:
const url = process.env.KV_REST_API_URL || process.env.REDIS_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.KV_REST_API_READ_ONLY_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const redis = new Redis({ url: url!, token: token! });

function ensureRedis() {
  if (!url || !token) {
    throw new Error("Upstash Redis not configured. Expected KV_REST_API_URL/REDIS_URL and KV_REST_API_TOKEN.");
  }
}

export async function savePaste(p: Paste): Promise<Paste> {
  ensureRedis();
  if (p.content.length > MAX_CONTENT) throw new Error(`Content too large (max ${MAX_CONTENT} chars).`);
  await redis.set(PREFIX + p.id, p);
  return p;
}

export async function getPaste(id: string): Promise<Paste | null> {
  ensureRedis();
  if (!id) return null;
  return (await redis.get(PREFIX + id)) ?? null;
}

export async function deletePaste(id: string): Promise<void> {
  ensureRedis();
  await redis.del(PREFIX + id);
}
