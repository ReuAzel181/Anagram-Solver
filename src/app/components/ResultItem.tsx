"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";

interface ResultItemProps {
  word: string;
  score: number;
  isActive: boolean;
  showDefinitions: boolean;
  definitions: string[];
  isWordDomination: boolean;
  onActivate: () => void;
  onArchive: (word: string) => void;
  renderWord: (word: string) => React.ReactNode;
}

export function ResultItem({
  word,
  score,
  isActive,
  showDefinitions,
  definitions,
  isWordDomination,
  onActivate,
  onArchive,
  renderWord
}: ResultItemProps) {
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef<number | null>(null);
  const currentDrag = useRef(0);
  const itemRef = useRef<HTMLDivElement>(null);

  // Maximum drag width (px)
  const MAX_DRAG = 120;

  const getClientX = (e: React.TouchEvent | React.MouseEvent) => {
    if ("touches" in e) {
      return e.touches[0].clientX;
    }
    return (e as React.MouseEvent).clientX;
  };

  const handleDragStart = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isWordDomination) return;
    const clientX = getClientX(e);
    startX.current = clientX;
    setIsDragging(true);
  };

  const handleDragMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isWordDomination || !isDragging || startX.current === null) return;
    const clientX = getClientX(e);
    const delta = startX.current - clientX;
    
    // Only allow dragging to the left (positive delta)
    const newDrag = Math.max(0, Math.min(delta, MAX_DRAG));
    
    currentDrag.current = newDrag;
    setDragOffset(newDrag);
  };

  const handleDragEnd = () => {
    if (!isWordDomination) return;
    setIsDragging(false);
    startX.current = null;
    
    // If dragged significantly (e.g., > 60px), archive the word
    if (currentDrag.current > 60) {
      onArchive(word);
    }
    
    // Reset drag offset with a small delay or immediately?
    // If archived, the item will disappear.
    // If not archived, it snaps back.
    setDragOffset(0);
    currentDrag.current = 0;
  };

  return (
    <div
      ref={itemRef}
      className={`result-item ${isActive ? "result-active" : ""}`}
      onClick={onActivate}
      onTouchStart={handleDragStart}
      onTouchMove={handleDragMove}
      onTouchEnd={handleDragEnd}
      // Mouse events for desktop testing
      onMouseDown={handleDragStart}
      onMouseMove={handleDragMove}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
      style={{
        // Only override padding if dragging
        paddingRight: dragOffset > 0 ? `calc(0.625rem + ${dragOffset}px)` : undefined,
        transition: isDragging ? "none" : undefined,
        userSelect: "none", 
      }}
    >
      <div className="result-header">
        <div className="result-word">{renderWord(word)}</div>
        {isWordDomination ? (
          <div className="result-metrics">
            <div className="result-score">{score}</div>
          </div>
        ) : null}
      </div>
      {showDefinitions && definitions.length > 0 ? (
        <div className={`result-definition ${isActive ? "definition-expanded" : ""}`}>
          {definitions.map((definition, defIndex) => (
            <div key={`${word}-def-${defIndex}`} className="result-definition-line">
              {definition}
            </div>
          ))}
        </div>
      ) : showDefinitions ? (
        <div className="result-definition">No definition available.</div>
      ) : null}
      
      {isWordDomination ? (
        <button
          type="button"
          aria-label={`Archive ${word}`}
          title="Archive word"
          className="archive-rail"
          onClick={(e) => {
            e.stopPropagation();
            onArchive(word);
          }}
          style={{
            width: dragOffset > 0 ? `${dragOffset}px` : undefined,
            opacity: dragOffset > 0 ? 1 : undefined,
            transition: isDragging ? "none" : undefined,
          }}
        >
          ×
        </button>
      ) : null}
    </div>
  );
}
