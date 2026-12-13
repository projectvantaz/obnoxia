import { notFound } from "next/navigation";
import { getPaste } from "@/lib/kv";
import CopyButtons from "./CopyButtons";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function PasteView({
  params,
}: {
  params: { id: string };
}) {
  const paste = await getPaste(params.id).catch(() => null);
  if (!paste) return notFound();

  const created = new Date(paste.createdAt).toLocaleString();
  const updated = new Date(paste.updatedAt).toLocaleString();

  return (
    <main className="view">
      <div className="crumb">
        <Link href="/">← RawEdits</Link>
      </div>
      <h1>{paste.title || "Untitled"}</h1>
      <div className="meta">
        Created {created} · Updated {updated} · {paste.content.length} chars
      </div>
      <CopyButtons id={paste.id} content={paste.content} title={paste.title} />
      <pre>{paste.content}</pre>
    </main>
  );
}