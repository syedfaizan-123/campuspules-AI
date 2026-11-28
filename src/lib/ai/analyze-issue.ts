import type { IssueCategory, Priority } from "@/lib/domain";
import { CATEGORY_META } from "@/lib/domain";

export type IssueAnalysis = {
  mode: "rules";
  category: IssueCategory;
  priority: Priority;
  summary: string;
  reason: string;
  department: string;
  safetyNote: string | null;
};

const categoryRules: { category: IssueCategory; keywords: RegExp }[] = [
  { category: "PLUMBING", keywords: /water|leak|tap|drain|pipe|flush|toilet|washroom|basin|sewer/ },
  { category: "ELECTRICAL", keywords: /light|tube|bulb|wire|electric|socket|switch|projector|fan|power|short circuit|spark/ },
  { category: "WIFI", keywords: /wi-?fi|internet|network|signal|router|ethernet/ },
  { category: "CLEANLINESS", keywords: /dustbin|trash|garbage|waste|clean|dirty|spill|overflow|sweep/ },
  { category: "FURNITURE", keywords: /chair|desk|table|bench|cupboard|locker|furniture/ },
  { category: "INFRASTRUCTURE", keywords: /tile|wall|ceiling|ramp|road|path|pavement|stair|door|window|crack|roof/ },
];

const critical = /flood|fire|smoke|gas|live wire|exposed wire|collapse|structural|blocked exit|electrocution/;
const high = /leak|no water|dark|unsafe|broken glass|trip|slip|wheelchair|accessib|overflow|spark|shock/;
const low = /cosmetic|paint|scratch|squeak|label|sign|minor/;

function firstSentence(text: string, max = 170) {
  const clean = text.replace(/\s+/g, " ").trim();
  const sentence = clean.split(/(?<=[.!?])\s/)[0] ?? clean;
  return sentence.length > max ? `${sentence.slice(0, max - 1).trimEnd()}…` : sentence;
}

/**
 * Phase 2 fallback analyser.
 *
 * This is deliberately labelled as rules, not AI. When a real provider is
 * configured, implement it behind this function and return the provider result;
 * callers and the database columns stay the same.
 */
export async function analyzeIssue(input: {
  title: string;
  description: string;
  category: IssueCategory;
}): Promise<IssueAnalysis> {
  const text = `${input.title} ${input.description}`.toLowerCase();
  const matched = categoryRules.find((rule) => rule.keywords.test(text));
  const category = matched?.category ?? input.category;
  const department = CATEGORY_META[category].department;

  const priority: Priority = critical.test(text)
    ? "CRITICAL"
    : high.test(text)
      ? "HIGH"
      : low.test(text)
        ? "LOW"
        : "MEDIUM";

  const safetyNote = critical.test(text)
    ? "Possible safety risk detected. Keep the area clear and treat as urgent."
    : high.test(text)
      ? "Potential hazard detected. Avoid the area until it is inspected."
      : null;

  return {
    mode: "rules",
    category,
    priority,
    summary: firstSentence(input.description),
    department,
    safetyNote,
    reason: `Rule-based fallback (no AI provider configured): matched ${matched ? CATEGORY_META[matched.category].label.toLowerCase() : "general"} and ${priority.toLowerCase()} priority keywords.`,
  };
}
