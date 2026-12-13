"use client";

import { useEffect, useRef, useState } from "react";
import type { PasteIndexEntry } from "@/lib/types";

const DRAFT_KEY = "rawedits:draft";
const INDEX_KEY = "rawedits:index";

function loadIndex(): PasteIndexEntry[] {
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {}
  return [];
}

function saveIndex(list: PasteIndexEntry[]) {
  localStorage.setItem(INDEX_KEY, JSON.stringify(list));
}

export default function Home() {
  const [title, setTitle] = useState("Untitled");
  const [content, setContent] = useState("");
  const [id, setId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [index, setIndex] = useState<PasteIndexEntry[]>([]);
  const [status, setStatus] = useState("");
  const [statusErr, setStatusErr] = useState(false);
  const [busy, setBusy] = useState(false);

  const gutterRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load draft + index on mount
  useEffect(() => {
    setIndex(loadIndex());
    const d = localStorage.getItem(DRAFT_KEY);
    if (d) {
      setContent(d);
    }
  }, []);

  // Autosave draft (debounced)
  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(DRAFT_KEY, content), 400);
    return () => clearTimeout(t);
  }, [content]);

  function flash(msg: string, isErr = false) {
    setStatus(msg);
    setStatusErr(isErr);
    if (statusTimer.current) clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatus(""), 2400);
  }

  function syncScroll() {
    if (editorRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = editorRef.current.scrollTop;
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    const ta = e.currentTarget;

    // Ctrl/Cmd + S
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      void save();
      return;
    }

    // Tab inserts two spaces
    if (e.key === "Tab") {
      e.preventDefault();
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const next = content.slice(0, start) + "  " + content.slice(end);
      setContent(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
      return;
    }

    // Auto-indent on Enter
    if (e.key === "Enter") {
      const start = ta.selectionStart;
      const before = content.slice(0, start);
      const lineStart = before.lastIndexOf("\n") + 1;
      const lineIndent = before.slice(lineStart).match(/^\s*/)?.[0] ?? "";
      if (lineIndent.length > 0) {
        e.preventDefault();
        const next =
          content.slice(0, start) +
          "\n" +
          lineIndent +
          content.slice(ta.selectionEnd);
        setContent(next);
        requestAnimationFrame(() => {
          const pos = start + 1 + lineIndent.length;
          ta.selectionStart = ta.selectionEnd = pos;
        });
      }
    }
  }

  async function save() {
    setBusy(true);
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, token, title, content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      setId(data.id);
      setToken(data.token);

      const entry: PasteIndexEntry = {
        id: data.id,
        token: data.token,
        title,
        updatedAt: Date.now(),
      };
      const nextIndex = [entry, ...index.filter((e) => e.id !== data.id)].slice(0, 50);
      setIndex(nextIndex);
      saveIndex(nextIndex);

      flash("Saved ✓");
    } catch (e: any) {
      flash(e.message ?? "Save failed", true);
    } finally {
      setBusy(false);
    }
  }

  async function openPaste(entry: PasteIndexEntry) {
    try {
      const res = await fetch(`/api/paste/${entry.id}`);
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      setId(data.id);
      setToken(entry.token);
      setTitle(data.title);
      setContent(data.content);
      flash("Loaded");
    } catch (e: any) {
      flash(e.message ?? "Load failed", true);
    }
  }

  function newPaste() {
    setId(null);
    setToken(null);
    setTitle("Untitled");
    setContent("");
    editorRef.current?.focus();
  }

  function copyRaw() {
    if (!id) return;
    const url = `${location.origin}/p/${id}/raw`;
    navigator.clipboard.writeText(url).then(() => flash("Raw URL copied ✓"));
  }

  function copyShare() {
    if (!id) return;
    const url = `${location.origin}/p/${id}`;
    navigator.clipboard.writeText(url).then(() => flash("Share URL copied ✓"));
  }

  const lines = content.split("\n");
  const lineCount = lines.length;
  const robloxUrl =
    id && typeof window !== "undefined"
      ? `${window.location.origin}/p/${id}/raw`
      : null;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          RawEdits <span className="badge">RAW</span>
        </div>
        <button className="new-btn primary" onClick={newPaste}>
          + New paste
        </button>
        <ul className="pastes">
          {index.length === 0 && <div className="empty">No saved pastes yet.</div>}
          {index.map((p) => (
            <li key={p.id}>
              <button
                className={p.id === id ? "active" : ""}
                onClick={() => openPaste(p)}
                title={p.title}
              >
                {p.title || "Untitled"}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main className="main">
        <header className="topbar">
          <input
            className="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled"
          />
          <div className="actions">
            <button className="primary" onClick={save} disabled={busy || !content}>
              {busy ? "Saving…" : "Save"}
            </button>
            <button onClick={copyShare} disabled={!id}>
              Share
            </button>
            <button onClick={copyRaw} disabled={!id}>
              Raw URL
            </button>
            {id && (
              <a href={`/p/${id}`} target="_blank" rel="noreferrer">
                <button>View</button>
              </a>
            )}
          </div>
        </header>

        <div className="editor-wrap">
          <div className="gutter" ref={gutterRef}>
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            ref={editorRef}
            className="editor"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={onKeyDown}
            onScroll={syncScroll}
            spellCheck={false}
            placeholder="Paste your Lua here…"
          />
        </div>

        {robloxUrl && (
          <div className="roblox-snippet">
            <div style={{ color: "var(--text-dim)", marginBottom: 4 }}>
              Use in Roblox:
            </div>
            <code>
              {`loadstring(game:HttpGet("${robloxUrl}"))()`}
            </code>
          </div>
        )}

        <footer className="statusbar">
          <span className={"status" + (statusErr ? " error" : "")}>{status}</span>
          <span>
            {content.length} chars · {lineCount} lines
            {id ? ` · id ${id}` : " · unsaved"}
          </span>
        </footer>
      </main>
    </div>
  );
}