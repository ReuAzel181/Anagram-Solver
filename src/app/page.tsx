"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import { letterScores, solveAnagrams } from "../lib/anagram";
import { defaultWords } from "../data/defaultWords";
import { ResultItem } from "./components/ResultItem";
import gcideAEntries from "../data/wordlists/gcide_a-entries.json";
import gcideBEntries from "../data/wordlists/gcide_b-entries.json";
import gcideCEntries from "../data/wordlists/gcide_c-entries.json";
import gcideDEntries from "../data/wordlists/gcide_d-entries.json";
import gcideEEntries from "../data/wordlists/gcide_e-entries.json";
import gcideFEntries from "../data/wordlists/gcide_f-entries.json";
import gcideGEntries from "../data/wordlists/gcide_g-entries.json";
import gcideHEntries from "../data/wordlists/gcide_h-entries.json";
import gcideIEntries from "../data/wordlists/gcide_i-entries.json";
import gcideJEntries from "../data/wordlists/gcide_j-entries.json";
import gcideKEntries from "../data/wordlists/gcide_k-entries.json";
import gcideLEntries from "../data/wordlists/gcide_l-entries.json";
import gcideMEntries from "../data/wordlists/gcide_m-entries.json";
import gcideNEntries from "../data/wordlists/gcide_n-entries.json";
import gcideOEntries from "../data/wordlists/gcide_o-entries.json";
import gcidePEntries from "../data/wordlists/gcide_p-entries.json";
import gcideQEntries from "../data/wordlists/gcide_q-entries.json";
import gcideREntries from "../data/wordlists/gcide_r-entries.json";
import gcideSEntries from "../data/wordlists/gcide_s-entries.json";
import gcideTEntries from "../data/wordlists/gcide_t-entries.json";
import gcideUEntries from "../data/wordlists/gcide_u-entries.json";
import gcideVEntries from "../data/wordlists/gcide_v-entries.json";
import gcideWEntries from "../data/wordlists/gcide_w-entries.json";
import gcideXEntries from "../data/wordlists/gcide_x-entries.json";
import gcideYEntries from "../data/wordlists/gcide_y-entries.json";
import gcideZEntries from "../data/wordlists/gcide_z-entries.json";

type GcideDefinition = {
  definition?: string;
  part_of_speech?: string;
};

type GcideEntry = {
  definitions?: GcideDefinition[];
};

type FilterMode = "contains" | "starts" | "ends";

type FilterState = {
  rack: string;
  contains: string;
  startsWith: string;
  endsWith: string;
  filterMode: FilterMode;
};

const gcideData = {
  ...gcideAEntries,
  ...gcideBEntries,
  ...gcideCEntries,
  ...gcideDEntries,
  ...gcideEEntries,
  ...gcideFEntries,
  ...gcideGEntries,
  ...gcideHEntries,
  ...gcideIEntries,
  ...gcideJEntries,
  ...gcideKEntries,
  ...gcideLEntries,
  ...gcideMEntries,
  ...gcideNEntries,
  ...gcideOEntries,
  ...gcidePEntries,
  ...gcideQEntries,
  ...gcideREntries,
  ...gcideSEntries,
  ...gcideTEntries,
  ...gcideUEntries,
  ...gcideVEntries,
  ...gcideWEntries,
  ...gcideXEntries,
  ...gcideYEntries,
  ...gcideZEntries
} as Record<string, GcideEntry>;
const gcideWordList = Object.keys(gcideData).filter((word) => /^[a-z]+$/i.test(word));

const baseWordList = gcideWordList.length > 0 ? gcideWordList : defaultWords;

import { Header } from "./components/Header";
import { useWindowSize } from "../hooks/useWindowSize";

export default function HomePage() {
  const spaceGlyph = "□";
  const [rack, setRack] = useState("");
  const [contains, setContains] = useState("");
  const [startsWith, setStartsWith] = useState("");
  const [endsWith, setEndsWith] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("contains");
  const [filterInput, setFilterInput] = useState("");
  const [activeWord, setActiveWord] = useState("");
  const [activeHash, setActiveHash] = useState("");
  const [showDefinitions, setShowDefinitions] = useState(false);
  const [archivedWords, setArchivedWords] = useState<string[]>([]);
  const [pendingArchive, setPendingArchive] = useState<{ word: string; key: number } | null>(null);
  const isWordDomination = activeHash === "#word-domination";
  const { width } = useWindowSize();
  const windowWidth = width;

  const initialState: FilterState = {
    rack: "",
    contains: "",
    startsWith: "",
    endsWith: "",
    filterMode: "contains"
  };

  const tiles = useMemo(
    () =>
      rack
        .replace(/[^a-z?\s]/gi, "")
        .split("")
        .slice(0, isWordDomination ? 12 : 26),
    [rack, isWordDomination]
  );

  const words = useMemo(() => baseWordList, []);

  const results = useMemo(
    () =>
      solveAnagrams(words, {
        rack,
        contains,
        startsWith,
        endsWith,
        orderedFilters: isWordDomination
      }),
    [words, rack, contains, startsWith, endsWith, isWordDomination]
  );

  const archivedSet = useMemo(
    () => new Set(archivedWords.map((w) => w.toLowerCase())),
    [archivedWords]
  );

  const visibleResults = useMemo(
    () => results.filter((r) => !(isWordDomination && archivedSet.has(r.word))),
    [results, isWordDomination, archivedSet]
  );

  const resultsByLength = useMemo(() => {
    const groups = new Map<number, typeof results>();
    for (const result of visibleResults) {
      const group = groups.get(result.length);
      if (group) {
        group.push(result);
      } else {
        groups.set(result.length, [result]);
      }
    }
    return groups;
  }, [visibleResults]);

  const availableLengths = useMemo(
    () => Array.from(resultsByLength.keys()).sort((a, b) => b - a),
    [resultsByLength]
  );

  const [colPage, setColPage] = useState(0);
  const [colAnimDir, setColAnimDir] = useState<"next" | "prev" | null>(null);
  const maxCols = windowWidth && windowWidth <= 480 ? 1 : 4;
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(availableLengths.length / maxCols)),
    [availableLengths.length, maxCols]
  );
  useEffect(() => {
    if (colPage > totalPages - 1) {
      setColPage(totalPages - 1);
    }
  }, [colPage, totalPages]);
  const visibleLengthsPage = useMemo(
    () => availableLengths.slice(colPage * maxCols, colPage * maxCols + maxCols),
    [availableLengths, colPage]
  );

  const handlePrevCols = useCallback(() => {
    setColAnimDir("prev");
    setColPage((p) => Math.max(0, p - 1));
    setTimeout(() => setColAnimDir(null), 380);
  }, []);
  const handleNextCols = useCallback(() => {
    setColAnimDir("next");
    setColPage((p) => Math.min(totalPages - 1, p + 1));
    setTimeout(() => setColAnimDir(null), 380);
  }, [totalPages]);

  const applyState = useCallback((state: typeof initialState) => {
    setRack(state.rack);
    setContains(state.contains);
    setStartsWith(state.startsWith);
    setEndsWith(state.endsWith);
    setFilterMode(state.filterMode);
    setFilterInput(
      state.filterMode === "contains"
        ? state.contains
        : state.filterMode === "starts"
          ? state.startsWith
          : state.endsWith
    );
    setActiveWord("");
  }, []);

  

  const highlightedLetters = useMemo(
    () => filterInput.replace(/[^a-z]/gi, "").toUpperCase().split(""),
    [filterInput]
  );

  const renderWord = useCallback(
    (word: string) => {
      const upper = word.toUpperCase();
      const highlighted = new Array(upper.length).fill(false);
      const used = new Array(upper.length).fill(false);
      for (const letter of highlightedLetters) {
        const index = upper.split("").findIndex((char, idx) => char === letter && !used[idx]);
        if (index >= 0) {
          highlighted[index] = true;
          used[index] = true;
        }
      }
      return upper.split("").map((char, index) => (
        <span
          key={`${word}-${index}`}
          className={`result-letter ${highlighted[index] ? "result-letter-highlight" : ""}`}
        >
          {char}
        </span>
      ));
    },
    [highlightedLetters]
  );

  const getDefinitions = (word: string) => {
    const entry = gcideData[word.toLowerCase()];
    const definitions =
      entry?.definitions
        ?.filter((item): item is GcideDefinition & { definition: string } => Boolean(item.definition))
        ?.map((item) => {
          const cleaned = item.definition.replace(/\s+/g, " ").trim();
          const part = item.part_of_speech?.trim();
          return part ? `${cleaned} — ${part}` : cleaned;
        }) ?? [];
    return definitions;
  };

  const handleClear = () => {
    setRack("");
    setActiveWord("");
  };

  const handleClearAll = useCallback(() => {
    setRack("");
    setFilterInput("");
    setContains("");
    setStartsWith("");
    setEndsWith("");
    setActiveWord("");
  }, []);

  const handleToggleDefinitions = useCallback(() => {
    setShowDefinitions((prev) => {
      const next = !prev;
      if (!next) {
        setActiveWord("");
      }
      return next;
    });
  }, []);

  const handleFilterClear = () => {
    setFilterInput("");
    setContains("");
    setStartsWith("");
    setEndsWith("");
    setActiveWord("");
  };

  const handleFilterModeChange = (mode: FilterMode) => {
    const nextValue = filterInput;
    setFilterMode(mode);
    setFilterInput(nextValue);
    if (mode === "contains") {
      setContains(nextValue);
      setStartsWith("");
      setEndsWith("");
    } else if (mode === "starts") {
      setContains("");
      setStartsWith(nextValue);
      setEndsWith("");
    } else {
      setContains("");
      setStartsWith("");
      setEndsWith(nextValue);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const updateHash = () => {
      setActiveHash(window.location.hash || "");
    };
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => {
      window.removeEventListener("hashchange", updateHash);
    };
  }, []);

  const handleHomeClick = useCallback((event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (typeof window === "undefined") {
      return;
    }
    window.history.pushState({}, "", window.location.pathname);
    setActiveHash("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleWordDominationClick = useCallback((event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (typeof window === "undefined") {
      return;
    }
    window.history.pushState({}, "", "#word-domination");
    setActiveHash("#word-domination");
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    try {
      const stored = window.localStorage.getItem("anagramSolverState");
      if (!stored) {
        return;
      }
      const parsed = JSON.parse(stored) as Partial<FilterState>;
      applyState({
        rack: parsed.rack ?? "",
        contains: parsed.contains ?? "",
        startsWith: parsed.startsWith ?? "",
        endsWith: parsed.endsWith ?? "",
        filterMode: parsed.filterMode ?? "contains"
      });
    } catch {
      return;
    }
  }, [applyState]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    try {
      const raw = window.localStorage.getItem("wdArchiveV1");
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          setArchivedWords(arr.filter((x) => typeof x === "string"));
        }
      }
    } catch {}
  }, [setArchivedWords]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    try {
      window.localStorage.setItem("wdArchiveV1", JSON.stringify(archivedWords));
    } catch {}
  }, [archivedWords]);

  const handleArchive = useCallback((word: string) => {
    setArchivedWords((prev) => (prev.includes(word) ? prev : [...prev, word]));
    setPendingArchive({ word, key: Date.now() });
    const timer = setTimeout(() => {
      setPendingArchive((cur) => (cur && cur.word === word ? null : cur));
    }, 5000);
    return () => clearTimeout(timer);
  }, [setArchivedWords, setPendingArchive]);

  const handleUndoArchive = useCallback(() => {
    setPendingArchive(null);
    setArchivedWords((prev) => prev.filter((w) => w !== (pendingArchive?.word ?? "")));
  }, [pendingArchive, setArchivedWords, setPendingArchive]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const payload: FilterState = {
      rack,
      contains,
      startsWith,
      endsWith,
      filterMode
    };
    window.localStorage.setItem("anagramSolverState", JSON.stringify(payload));
  }, [rack, contains, startsWith, endsWith, filterMode]);

  useEffect(() => {
    if (isWordDomination) {
      return;
    }
    const nextRack = rack.replace(/\s+/g, "");
    const nextFilter = filterInput.replace(/\s+/g, "");
    const nextContains = contains.replace(/\s+/g, "");
    const nextStarts = startsWith.replace(/\s+/g, "");
    const nextEnds = endsWith.replace(/\s+/g, "");
    if (nextRack !== rack) {
      setRack(nextRack);
    }
    if (nextFilter !== filterInput) {
      setFilterInput(nextFilter);
    }
    if (nextContains !== contains) {
      setContains(nextContains);
    }
    if (nextStarts !== startsWith) {
      setStartsWith(nextStarts);
    }
    if (nextEnds !== endsWith) {
      setEndsWith(nextEnds);
    }
  }, [isWordDomination, rack, filterInput, contains, startsWith, endsWith]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isWordDomination) {
        return;
      }
      if (event.ctrlKey && !event.altKey && !event.metaKey && event.key.toLowerCase() === "c") {
        event.preventDefault();
        handleClearAll();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleClearAll, isWordDomination]);

  return (
    <main className={`page ${isWordDomination ? "page-word-domination" : "page-home"}`}>
      <div className="shell">
        <Header 
          activeHash={activeHash}
          onHomeClick={handleHomeClick}
          onWordDominationClick={handleWordDominationClick}
        />

        <section className="hero">
          <h1 className="hero-title">
            {isWordDomination ? "Word Domination." : "Find anagrams fast."}
          </h1>
          <p className="hero-subtitle">
            {isWordDomination ? (
              "Use rack tiles, space slots, and length columns to hunt the best Word Domination moves."
            ) : (
              <>
                Professional, focused anagram solving with clean filters and length-based grouping.
                <br />
                Add your letters, tune the constraints, and see matches instantly.
              </>
            )}
          </p>
        </section>

        <section className="grid">
          <div className="settings-column">
            <div className="card panel">
              <div className="card-title">Solve Settings</div>
              <div className="settings-stack">
              <div className="field">
                <div className="field-header">
                  <label htmlFor="rack">Rack letters</label>
                  <button className="inline-clear" type="button" onClick={handleClear}>
                    Clear
                  </button>
                </div>
                <input
                  id="rack"
                  className="input rack-input"
                  placeholder="ENTER LETTERS"
                  value={isWordDomination ? rack : rack}
                  maxLength={isWordDomination ? 12 : 26}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(event) => {
                    const raw = event.target.value;
                    const cleaned = (isWordDomination ? raw.replace(/\s+/g, "") : raw)
                      .replace(/[^a-z?]/gi, "")
                      .toUpperCase();
                    const max = isWordDomination ? 12 : 26;
                    setRack(cleaned.slice(0, max));
                  }}
                />
                {isWordDomination ? (
                  <div className="helper">Letters: {rack.replace(/\s/g, "").length}/12</div>
                ) : (
                  <div className="helper">Letters only. Up to 26 tiles.</div>
                )}
                {isWordDomination ? (
                  <div className="tile-row">
                    {tiles.length === 0 ? <div className="helper">Add letters to preview tiles.</div> : null}
                    {tiles.map((tile, index) => {
                      const normalizedTile = tile.toLowerCase();
                      const tileScore = letterScores[normalizedTile] ?? 0;
                      return (
                        <div key={`${tile}-${index}`} className={`tile ${tile === " " ? "tile-space" : ""}`}>
                          {tile === " " ? "" : tile}
                          {tile !== " " ? <span className="tile-score">{tileScore}</span> : null}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              <div className="field">
                <div className="field-header">
                  <label>Filter mode</label>
                  <button className="inline-clear" type="button" onClick={handleFilterClear}>
                    Clear
                  </button>
                </div>
                <div className="toggle-group">
                  <button
                    type="button"
                    className={`toggle-button ${filterMode === "contains" ? "toggle-active" : ""}`}
                    onClick={() => handleFilterModeChange("contains")}
                  >
                    Contain
                  </button>
                  <button
                    type="button"
                    className={`toggle-button ${filterMode === "starts" ? "toggle-active" : ""}`}
                    onClick={() => handleFilterModeChange("starts")}
                  >
                    Begin
                  </button>
                  <button
                    type="button"
                    className={`toggle-button ${filterMode === "ends" ? "toggle-active" : ""}`}
                    onClick={() => handleFilterModeChange("ends")}
                  >
                    End
                  </button>
                </div>
                <input
                  id="filter"
                  className="input filter-input"
                  placeholder="ENTER LETTERS"
                  value={isWordDomination ? filterInput.replace(/ /g, spaceGlyph) : filterInput}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(event) => {
                    const value = event.target.value
                      .replace(new RegExp(spaceGlyph, "g"), isWordDomination ? " " : "")
                      .replace(isWordDomination ? /[^a-z?\s]/gi : /[^a-z?]/gi, "")
                      .toUpperCase();
                    setFilterInput(value);
                    if (filterMode === "contains") {
                      setContains(value);
                      setStartsWith("");
                      setEndsWith("");
                    } else if (filterMode === "starts") {
                      setContains("");
                      setStartsWith(value);
                      setEndsWith("");
                    } else {
                      setContains("");
                      setStartsWith("");
                      setEndsWith(value);
                    }
                  }}
                />
              </div>

              </div>
            </div>
            {isWordDomination ? (
              <div className="shortcut-note">Shortcut: Ctrl+C clears all inputs.</div>
            ) : null}
          </div>

          <div className="card panel">
            <div className="results-header">
              <div className="results-header-row">
                <div className="card-title">Results</div>
                <div className="badge">{visibleResults.length} matches</div>
              </div>
              <div className="results-summary">
                <span>Longest to shortest</span>
                <div className="results-controls">
                  {totalPages > 1 ? (
                    <>
                      <button
                        type="button"
                        className="button button-ghost scroll-button"
                        aria-label="Previous columns"
                        title="Previous columns"
                        onClick={handlePrevCols}
                        disabled={colPage === 0}
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        className="button button-ghost scroll-button"
                        aria-label="Next columns"
                        title="Next columns"
                        onClick={handleNextCols}
                        disabled={colPage >= totalPages - 1}
                      >
                        ›
                      </button>
                    </>
                  ) : null}
                  <button
                    type="button"
                    className={`toggle-button ${showDefinitions ? "toggle-active" : ""}`}
                    onClick={handleToggleDefinitions}
                  >
                    Definitions
                  </button>
                </div>
              </div>
            </div>

            {visibleResults.length === 0 ? (
              <div className="empty">Enter your rack letters to see suggestions instantly.</div>
            ) : (
              <div className="results-scroll">
                <div className="results-track-viewport" style={{ overflow: "hidden", width: "100%" }}>
                  <div
                    className="results-track"
                    style={{
                      display: "flex",
                      width: `${totalPages * 100}%`,
                      transform: `translateX(-${(colPage * 100) / totalPages}%)`,
                      transition: "transform 0.4s cubic-bezier(0.2, 0.6, 0.2, 1)",
                    }}
                  >
                    {Array.from({ length: totalPages }).map((_, pageIndex) => {
                      const pageLengths = availableLengths.slice(
                        pageIndex * maxCols,
                        (pageIndex + 1) * maxCols
                      );

                      return (
                        <div
                          key={pageIndex}
                          className="results-page"
                          style={{
                            width: `${100 / totalPages}%`,
                            display: "grid",
                            gridTemplateColumns: `repeat(${maxCols}, minmax(0, 1fr))`,
                            gap: "10px",
                            padding: "0 2px",
                            alignItems: "start",
                          }}
                        >
                          {pageLengths.map((length) => {
                            const items = resultsByLength.get(length) ?? [];
                            const itemsSorted = [...items].sort((a, b) => b.score - a.score || a.word.localeCompare(b.word));
                            return (
                              <div key={length} className="results-column">
                                <div className="column-header">Length {length}</div>
                                <div className="results-list">
                                  {itemsSorted.map((result) => {
                                    const isActive = activeWord === result.word;
                                    const shouldShowDefinitions = showDefinitions;
                                    const definitions = shouldShowDefinitions ? getDefinitions(result.word) : [];
                                    return (
                                      <ResultItem
                                        key={result.word}
                                        word={result.word}
                                        score={result.score}
                                        isActive={isActive}
                                        showDefinitions={shouldShowDefinitions}
                                        definitions={definitions}
                                        isWordDomination={isWordDomination}
                                        onActivate={() => {
                                          if (!showDefinitions) {
                                            setShowDefinitions(true);
                                            setActiveWord(result.word);
                                            return;
                                          }
                                          setActiveWord(isActive ? "" : result.word);
                                        }}
                                        onArchive={handleArchive}
                                        renderWord={renderWord}
                                      />
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
                {isWordDomination && pendingArchive ? (
                  <div className="undo-bar" key={pendingArchive.key}>
                    <div className="undo-text">
                      Archived “{pendingArchive.word}”.&nbsp;
                      <button className="inline-clear" type="button" onClick={handleUndoArchive}>
                        Undo
                      </button>
                    </div>
                    <div className="undo-progress">
                      <div className="undo-progress-inner" />
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
