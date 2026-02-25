"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useWindowSize } from "../../hooks/useWindowSize";

interface HeaderProps {
  activeHash?: string;
  isArchive?: boolean;
  onHomeClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  onWordDominationClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function Header({
  activeHash,
  isArchive = false,
  onHomeClick,
  onWordDominationClick
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { width } = useWindowSize();
  const isMobile = width !== undefined && width <= 480; // Match CSS breakpoint

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  return (
    <header className="topbar">
      <Link 
        className="brand" 
        href="/" 
        onClick={(e) => {
          if (onHomeClick) onHomeClick(e);
          setMenuOpen(false);
        }}
      >
        <div className="brand-mark">A</div>
        <div>Anagram Solver</div>
      </Link>

      {isMobile ? (
        <>
          <button 
            type="button"
            className={`burger-button ${menuOpen ? "burger-active" : ""}`}
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            <div className="burger-line"></div>
            <div className="burger-line"></div>
            <div className="burger-line"></div>
          </button>
          
          {menuOpen && (
            <div className="mobile-menu">
              <div className="mobile-nav-links">
                <Link 
                  href="/" 
                  className={`nav-link mobile-link ${!isArchive && activeHash !== "#word-domination" ? "nav-active" : ""}`}
                  onClick={(e) => {
                    if (onHomeClick) onHomeClick(e);
                    setMenuOpen(false);
                  }}
                >
                  Home
                </Link>
                
                <Link
                  href={isArchive ? "/#word-domination" : "#word-domination"}
                  onClick={(e) => {
                    if (!isArchive && onWordDominationClick) onWordDominationClick(e);
                    setMenuOpen(false);
                  }}
                  className={`nav-link mobile-link ${activeHash === "#word-domination" ? "nav-active" : ""}`}
                >
                  Word Domination
                </Link>
                
                <Link 
                  href="/archive" 
                  className={`nav-link mobile-link ${isArchive ? "nav-active" : ""}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Archive
                </Link>
                
                <div className="nav-soon mobile-link" data-soon="Coming soon">
                  Fast matching
                </div>
                <div className="nav-soon mobile-link" data-soon="Coming soon">
                  Smart filters
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="topbar-links">
          {!isArchive && (
            <a
              href="#word-domination"
              onClick={onWordDominationClick}
              className={`nav-link ${activeHash === "#word-domination" ? "nav-active" : ""}`}
            >
              Word Domination
            </a>
          )}
          
          {isArchive && (
            <>
            <Link href="/" className="nav-link">Home</Link>
            <a href="/#word-domination" className="nav-link">Word Domination</a>
            </>
          )}

          <Link 
            href="/archive" 
            className={`nav-link ${isArchive ? "nav-active" : ""}`}
          >
            Archive
          </Link>
          
          <span className="nav-soon" data-soon="Coming soon">
            Fast matching
          </span>
          <span className="nav-soon" data-soon="Coming soon">
            Smart filters
          </span>
        </div>
      )}
    </header>
  );
}
