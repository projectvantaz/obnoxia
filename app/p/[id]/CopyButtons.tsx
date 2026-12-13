"use client";

import { useState } from "react";

export default function CopyButtons({
  id,
  content,
  title,
}: {
  id: string;
  content: string;
  title: string;
}) {
  const [flash, setFlash] = useState<string | null>(null);

  function copy(text: string, label: string) {
    navigator.clipboard.writeText(text).then(() => {
      setFlash(label);
      setTimeout(() => setFlash(null), 1600);
    });
  }

  function download() {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (title || "paste").replace(/[^\w.-]+/g, "_") + ".lua";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="actions">
      <button onClick={() => copy(content, "Content copied")}>Copy content</button>
      <button
        onClick={() =>
          copy(`${location.origin}/p/${id}`, "Share URL copied")
        }
      >
        Copy share URL
      </button>
      <button
        onClick={() =>
          copy(`${location.origin}/p/${id}/raw`, "Raw URL copied")
        }
      >
        Copy raw URL
      </button>
      <a href={`/p/${id}/raw`} target="_blank" rel="noreferrer">
        <button>Open raw</button>
      </a>
      <button onClick={download}>Download</button>
      {flash && <span style={{ alignSelf: "center", color: "var(--accent)", fontSize: 12 }}>{flash} ✓</span>}
    </div>
  );
}