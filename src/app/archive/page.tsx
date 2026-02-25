"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { Header } from "../components/Header";

export default function ArchivePage() {
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("wdArchiveV1");
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        setItems(arr.filter((x) => typeof x === "string"));
      }
    } catch {}
  }, []);

  const sorted = useMemo(() => [...items].sort((a, b) => a.localeCompare(b)), [items]);

  const handleUnarchive = (word: string) => {
    const next = items.filter((w) => w !== word);
    setItems(next);
    try {
      window.localStorage.setItem("wdArchiveV1", JSON.stringify(next));
    } catch {}
  };

  const handleClear = () => {
    setItems([]);
    try {
      window.localStorage.setItem("wdArchiveV1", JSON.stringify([]));
    } catch {}
  };

  return (
    <main className="page page-word-domination">
      <div className="shell">
        <Header isArchive />

        <section className="hero">
          <h1 className="hero-title">Archived Words</h1>
          <p className="hero-subtitle">
            Words you have archived from Word Domination.
          </p>
        </section>

        <section className="grid" style={{ gridTemplateColumns: "1fr" }}>
          <div className="card panel">
            <div className="results-header">
              <div className="results-header-row">
                <div className="card-title">Archive</div>
                <div className="badge">{items.length} archived</div>
              </div>
              <div className="results-summary">
                <span>A-Z</span>
                <div className="results-controls">
                  <button 
                    className="button button-secondary" 
                    onClick={handleClear} 
                    disabled={items.length === 0}
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>

            {sorted.length === 0 ? (
              <div className="empty">No archived words.</div>
            ) : (
              <div className="results-list">
                {sorted.map((word) => (
                  <div key={word} className="result-item" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "default" }}>
                    <div className="result-word" style={{ fontSize: "1rem" }}>{word.toUpperCase()}</div>
                    <button 
                      className="button button-ghost" 
                      onClick={() => handleUnarchive(word)}
                      title="Remove from archive"
                    >
                      Unarchive
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
