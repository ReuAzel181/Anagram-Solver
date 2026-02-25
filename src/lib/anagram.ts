export type SolveOptions = {
  rack: string;
  contains: string;
  startsWith: string;
  endsWith: string;
  limit?: number;
  orderedFilters?: boolean;
};

export type SolveResult = {
  word: string;
  score: number;
  length: number;
};

export const letterScores: Record<string, number> = {
  a: 1,
  b: 4,
  c: 4,
  d: 2,
  e: 1,
  f: 4,
  g: 3,
  h: 3,
  i: 1,
  j: 10,
  k: 5,
  l: 1,
  m: 3,
  n: 1,
  o: 1,
  p: 4,
  q: 10,
  r: 1,
  s: 1,
  t: 1,
  u: 2,
  v: 4,
  w: 4,
  x: 8,
  y: 4,
  z: 10
};

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z?]/g, "");
const normalizeRack = (value: string) => value.toLowerCase().replace(/[^a-z?]/g, "");
const normalizeOrdered = (value: string) => value.toLowerCase().replace(/[^a-z?\s]/g, "");
const stripSpaces = (value: string) => value.replace(/\s/g, "");

const countLetters = (value: string) => {
  const counts: Record<string, number> = {};
  for (const ch of value) {
    counts[ch] = (counts[ch] ?? 0) + 1;
  }
  return counts;
};

const canBuildWithRack = (word: string, rack: string) => {
  const rackCounts = countLetters(rack.replace(/\?/g, ""));
  let blanks = rack.split("").filter((c) => c === "?").length;
  for (const ch of word) {
    const count = rackCounts[ch] ?? 0;
    if (count > 0) {
      rackCounts[ch] = count - 1;
    } else if (blanks > 0) {
      blanks -= 1;
    } else {
      return false;
    }
  }
  return true;
};

const scoreWord = (word: string, rack: string) => {
  const rackCounts = countLetters(rack.replace(/\?/g, ""));
  let blanks = rack.split("").filter((c) => c === "?").length;
  let score = 0;
  for (const ch of word) {
    const count = rackCounts[ch] ?? 0;
    if (count > 0) {
      rackCounts[ch] = count - 1;
      score += letterScores[ch] ?? 0;
    } else if (blanks > 0) {
      blanks -= 1;
    } else {
      score += letterScores[ch] ?? 0;
    }
  }
  return score;
};

const matchOrderedAt = (word: string, pattern: string, startIndex: number, rack: string) => {
  const rackCounts = countLetters(rack.replace(/\?/g, ""));
  let blanks = rack.split("").filter((c) => c === "?").length;
  for (let i = 0; i < word.length; i += 1) {
    const inPattern = i >= startIndex && i < startIndex + pattern.length;
    if (inPattern) {
      const patternChar = pattern[i - startIndex];
      if (patternChar === " " || patternChar === "?") {
        const count = rackCounts[word[i]] ?? 0;
        if (count > 0) {
          rackCounts[word[i]] = count - 1;
        } else if (blanks > 0) {
          blanks -= 1;
        } else {
          return false;
        }
      } else if (patternChar !== word[i]) {
        return false;
      }
    } else {
      const count = rackCounts[word[i]] ?? 0;
      if (count > 0) {
        rackCounts[word[i]] = count - 1;
      } else if (blanks > 0) {
        blanks -= 1;
      } else {
        return false;
      }
    }
  }
  return true;
};

const matchesOrderedPattern = (word: string, pattern: string, mode: "contains" | "starts" | "ends", rack: string) => {
  if (!pattern) {
    return true;
  }
  if (pattern.length > word.length) {
    return false;
  }
  if (mode === "starts" || mode === "contains") {
    return matchOrderedAt(word, pattern, 0, rack);
  }
  return matchOrderedAt(word, pattern, word.length - pattern.length, rack);
};

export const solveAnagrams = (words: string[], options: SolveOptions): SolveResult[] => {
  const rack = normalizeRack(options.rack);
  const orderedFilters = options.orderedFilters ?? false;
  const contains = orderedFilters ? "" : normalize(options.contains);
  const startsWith = orderedFilters ? "" : normalize(options.startsWith);
  const endsWith = orderedFilters ? "" : normalize(options.endsWith);
  const orderedContains = orderedFilters ? normalizeOrdered(options.contains) : "";
  const orderedStarts = orderedFilters ? normalizeOrdered(options.startsWith) : "";
  const orderedEnds = orderedFilters ? normalizeOrdered(options.endsWith) : "";
  const orderedPattern = orderedContains || orderedStarts || orderedEnds;
  const orderedMode = orderedContains ? "contains" : orderedStarts ? "starts" : orderedEnds ? "ends" : "contains";
  const orderedLetters = stripSpaces(orderedPattern);
  const effectiveRack = orderedFilters ? `${rack}${orderedLetters}` : `${rack}${contains}${startsWith}${endsWith}`;
  if (!effectiveRack) {
    return [];
  }
  const minLength = 2;
  const rawMax = orderedFilters ? rack.length + orderedLetters.length : effectiveRack.length;
  const maxLengthCap = 9;
  const maxLength = Math.min(rawMax, maxLengthCap);
  const limit = options.limit ?? 0;
  const containsCounts = orderedFilters ? {} : countLetters(contains);

  const results: SolveResult[] = [];
  for (const rawWord of words) {
    const word = rawWord.toLowerCase().replace(/[^a-z]/g, "");
    if (!word) {
      continue;
    }
    if (word.length < minLength || word.length > maxLength) {
      continue;
    }
    if (orderedFilters) {
      if (orderedPattern && !matchesOrderedPattern(word, orderedPattern, orderedMode, rack)) {
        continue;
      }
      if (!orderedPattern && !canBuildWithRack(word, rack)) {
        continue;
      }
    } else {
      if (startsWith && !word.startsWith(startsWith)) {
        continue;
      }
      if (endsWith && !word.endsWith(endsWith)) {
        continue;
      }
      let containsOk = true;
      if (contains) {
        const wordCounts = countLetters(word);
        for (const [letter, count] of Object.entries(containsCounts)) {
          if ((wordCounts[letter] ?? 0) < count) {
            containsOk = false;
            break;
          }
        }
      }
      if (!containsOk) {
        continue;
      }
      if (!canBuildWithRack(word, effectiveRack)) {
        continue;
      }
    }
    let score = scoreWord(word, effectiveRack);
    if (word.length >= 7) {
      score += 50;
    }
    results.push({
      word,
      score,
      length: word.length
    });
  }

  const sorted = results.sort((a, b) => b.length - a.length || a.word.localeCompare(b.word));
  if (limit > 0) {
    return sorted.slice(0, limit);
  }
  return sorted;
};
