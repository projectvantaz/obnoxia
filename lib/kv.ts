import { Redis } from "@upstash/redis";
import type { Paste } from "./types";

const PREFIX = "rawedits:paste:";
const MAX_CONTENT = 200_000;

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

function ensureRedis() {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    throw new Error("Upstash Redis not configured. Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.");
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