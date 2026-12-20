/**
 * Deterministic lost/found matching. It intentionally runs without an external
 * AI key so matching keeps working in every deployment, while still scoring the
 * same signals an assistant would use: category, description, name, colour,
 * brand, location, date and whether a photo was supplied.
 */

export const MATCH_THRESHOLD = 45;

export type MatchSide = {
  id: string;
  name: string;
  category: string;
  description: string;
  color: string | null;
  brand: string | null;
  location: string;
  date: Date;
  hasImage: boolean;
};

export type MatchResult = {
  score: number;
  reasons: string[];
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "been",
  "but",
  "by",
  "for",
  "from",
  "had",
  "has",
  "have",
  "he",
  "her",
  "his",
  "i",
  "in",
  "is",
  "it",
  "its",
  "my",
  "of",
  "on",
  "or",
  "our",
  "she",
  "that",
  "the",
  "their",
  "them",
  "there",
  "they",
  "this",
  "to",
  "was",
  "we",
  "were",
  "with",
  "you",
  "your",
]);

function tokens(value: string | null | undefined) {
  if (!value) return new Set<string>();
  return new Set(
    value
      .toLowerCase()
      .split(/[^a-z0-9]+/g)
      .filter((word) => word.length > 2 && !STOP_WORDS.has(word)),
  );
}

function overlap(left: Set<string>, right: Set<string>) {
  if (left.size === 0 || right.size === 0) return { ratio: 0, shared: [] as string[] };
  const shared: string[] = [];
  for (const word of left) {
    if (right.has(word)) shared.push(word);
  }
  return { ratio: shared.length / Math.min(left.size, right.size), shared };
}

function normalize(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

function sameText(left: string | null | undefined, right: string | null | undefined) {
  const a = normalize(left);
  const b = normalize(right);
  if (!a || !b) return false;
  return a === b || a.includes(b) || b.includes(a);
}

function dayDistance(left: Date, right: Date) {
  const ms = Math.abs(left.getTime() - right.getTime());
  return Math.floor(ms / 86_400_000);
}

export function scoreLostFoundMatch(lost: MatchSide, found: MatchSide): MatchResult {
  let score = 0;
  const reasons: string[] = [];

  if (lost.category === found.category) {
    score += 30;
    reasons.push(`Same category (${lost.category.toLowerCase().replaceAll("_", " ")})`);
  }

  const nameOverlap = overlap(tokens(lost.name), tokens(found.name));
  if (nameOverlap.ratio > 0) {
    score += Math.round(nameOverlap.ratio * 18);
    if (nameOverlap.ratio >= 0.5) reasons.push("Item name matches");
  }

  const descriptionOverlap = overlap(tokens(lost.description), tokens(found.description));
  if (descriptionOverlap.ratio > 0) {
    score += Math.round(descriptionOverlap.ratio * 22);
    if (descriptionOverlap.ratio >= 0.35) {
      reasons.push(`Description shares: ${descriptionOverlap.shared.slice(0, 4).join(", ")}`);
    }
  }

  const locationOverlap = overlap(tokens(lost.location), tokens(found.location));
  if (locationOverlap.ratio > 0) {
    score += Math.round(locationOverlap.ratio * 12);
    if (locationOverlap.ratio >= 0.4) reasons.push("Location details overlap");
  }

  if (sameText(lost.color, found.color)) {
    score += 8;
    reasons.push(`Same colour (${found.color})`);
  }

  if (sameText(lost.brand, found.brand)) {
    score += 5;
    reasons.push(`Same brand (${found.brand})`);
  }

  const distance = dayDistance(lost.date, found.date);
  if (distance <= 30) {
    const dateScore = distance === 0 ? 5 : distance <= 1 ? 4 : distance <= 3 ? 3 : distance <= 7 ? 2 : 1;
    score += dateScore;
    if (distance <= 7) reasons.push("Lost and found dates are close");
  }

  if (lost.hasImage && found.hasImage) {
    score += 2;
    reasons.push("Both reports include a photo");
  }

  return { score: Math.min(100, score), reasons };
}
