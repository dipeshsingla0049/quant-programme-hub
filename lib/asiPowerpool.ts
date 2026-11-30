/**
 * Standings for the ASI Region Thematic PowerPool Challenge (28 Nov – 20 Dec),
 * from BRAIN's ASI/AQP report in data/asi-powerpool (cumulative from 28 Nov).
 *
 * Ranking: most ASI PowerPool alphas (Alphas_ASI_PP); ties go to the lower
 * average production correlation over all alphas, then more simulations.
 * Qualifying (all three): avg prod corr < 0.75 over all alphas submitted,
 * at least 10,000 simulations, and at least 3 USA alphas tagged for AQP with
 * production correlation below 0.6 (the report gives their average, so the
 * site checks the average).
 */
import raw from "@/data/asi-powerpool";
import type { RawReport } from "./reports";
import type { Check, Group, Standing } from "./standings";
import { CAMPUSES } from "./standings";
import type { UserTier } from "./types";

type Cell = string | number | null;

export interface AsiRow {
  alias: string;
  tier: UserTier;
  name: string;
  university: string;
  simulations: number;
  submissions: number;
  ppAlphas: number;
  /** Over all alphas submitted from 28 Nov; null with no alphas. */
  avgProdCorr: number | null;
  aqpTagged: number;
  /** Average production correlation of the AQP-tagged USA alphas; null when none. */
  usaAqpCorr: number | null;
}

export const LIMITS = { prodCorr: 0.75, simulations: 10_000, aqp: 3, aqpCorr: 0.6 } as const;

/** Prize for a place, 1-based; null outside the top 20. */
export function prizeFor(place: number): string | null {
  if (place === 1) return "$200";
  if (place === 2) return "$150";
  if (place === 3) return "$100";
  if (place <= 10) return "$50";
  if (place <= 20) return "$25";
  return null;
}

function parse(report: RawReport): { date: string; rows: AsiRow[] } {
  const idx = new Map(report.columns.map((c, i) => [c, i]));
  const get = (r: Cell[], c: string): Cell => {
    const i = idx.get(c);
    return i === undefined ? null : (r[i] ?? null);
  };
  const num = (r: Cell[], c: string) => {
    const v = get(r, c);
    return typeof v === "number" ? v : null;
  };
  const str = (r: Cell[], c: string) => String(get(r, c) ?? "").trim();
  return {
    date: report.date,
    rows: report.rows.map((r) => {
      const submissions = num(r, "TotalSubmissions") ?? 0;
      const aqpTagged = num(r, "Alphas_AQP_tagged") ?? 0;
      const pc = num(r, "AvgProdCorr");
      return {
        alias: str(r, "UserAlias"),
        tier: str(r, "UserTypeLabel") as UserTier,
        name: `${str(r, "FirstName")} ${str(r, "LastName")}`.replace(/\s+\.$/, "").trim(),
        university: str(r, "UniversityName"),
        simulations: num(r, "TotalSimulations") ?? 0,
        submissions,
        ppAlphas: num(r, "Alphas_ASI_PP") ?? 0,
        // Exactly 0 means the report had no correlation, not a perfect score.
        avgProdCorr: submissions > 0 && pc ? pc : null,
        aqpTagged,
        usaAqpCorr: aqpTagged > 0 ? num(r, "USA_AQP_AvgProdCorr") : null,
      };
    }),
  };
}

const reports = (raw as RawReport[]).map(parse).sort((a, b) => a.date.localeCompare(b.date));
const latest = reports.at(-1);

/** Last day the newest ASI report covers, or null before the first one. */
export const asiReportDate: string | null = latest?.date ?? null;

/** Ranking order: most PowerPool alphas, then lower avg prod corr, then more simulations, then name. */
const byRank = (a: AsiRow, b: AsiRow) =>
  b.ppAlphas - a.ppAlphas ||
  (a.avgProdCorr ?? Infinity) - (b.avgProdCorr ?? Infinity) ||
  b.simulations - a.simulations ||
  a.name.localeCompare(b.name);

/** Everyone with at least one ASI PowerPool alpha, in ranking order. */
export const asiRanked: AsiRow[] = (latest?.rows ?? []).filter((r) => r.ppAlphas > 0).sort(byRank);

export function qualifies(r: AsiRow): boolean {
  return (
    r.avgProdCorr !== null &&
    r.avgProdCorr < LIMITS.prodCorr &&
    r.simulations >= LIMITS.simulations &&
    r.aqpTagged >= LIMITS.aqp &&
    r.usaAqpCorr !== null &&
    r.usaAqpCorr < LIMITS.aqpCorr
  );
}

const fmt = (v: number, d = 0) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

function checks(r: AsiRow): Check[] {
  return [
    r.avgProdCorr === null
      ? { value: "—", state: "na" }
      : { value: fmt(r.avgProdCorr, 3), state: r.avgProdCorr < LIMITS.prodCorr ? "pass" : "fail" },
    { value: fmt(r.simulations), state: r.simulations >= LIMITS.simulations ? "pass" : "open" },
    { value: fmt(r.aqpTagged), state: r.aqpTagged >= LIMITS.aqp ? "pass" : "open" },
    r.usaAqpCorr === null
      ? { value: "—", state: "na" }
      : { value: fmt(r.usaAqpCorr, 3), state: r.usaAqpCorr < LIMITS.aqpCorr ? "pass" : "fail" },
  ];
}

/** What's still missing to qualify, e.g. "needs 7,200 more simulations · 3 more AQP-tagged USA alphas". */
function missing(r: AsiRow): string[] {
  const out: string[] = [];
  if (r.simulations < LIMITS.simulations) out.push(`${fmt(LIMITS.simulations - r.simulations)} more simulations`);
  if (r.aqpTagged < LIMITS.aqp) out.push(`${LIMITS.aqp - r.aqpTagged} more AQP-tagged USA ${LIMITS.aqp - r.aqpTagged === 1 ? "alpha" : "alphas"}`);
  const fixes: string[] = [];
  if (r.avgProdCorr !== null && r.avgProdCorr >= LIMITS.prodCorr) fixes.push("avg prod corr must be below 0.75");
  if (r.usaAqpCorr !== null && r.usaAqpCorr >= LIMITS.aqpCorr) fixes.push("AQP alphas' prod corr must be below 0.6");
  return [...(out.length ? [`needs ${out.join(" and ")}`] : []), ...fixes];
}

const sentence = (parts: string[]) => {
  const s = parts.join(" · ");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

function standing(r: AsiRow, position: number | null): Standing {
  const prize = position ? prizeFor(position) : null;
  const ok = qualifies(r);
  const needed = ok
    ? prize
      ? `Qualified · in line for ${prize}${position && position > 3 ? " each" : ""}`
      : "Qualified · outside the top 20"
    : position
      ? `${sentence(missing(r))} ${prize ? `to win ${prize}` : "to qualify"}`
      : "Submit an ASI PowerPool alpha to be ranked";
  return {
    alias: r.alias,
    name: r.name,
    university: r.university,
    tier: r.tier,
    position,
    score: position ? fmt(r.ppAlphas) : "0",
    checks: checks(r),
    flags: [],
    needed,
    good: ok && !!prize,
    lastPeriod: null,
  };
}

/** The leaderboard groups for MilestoneBoard. */
export function asiGroups(): Group[] {
  const ranked = asiRanked.map((r, i) => standing(r, i + 1));
  const notYet = (latest?.rows ?? [])
    .filter((r) => r.ppAlphas === 0)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((r) => standing(r, null));
  return [
    {
      id: "top",
      title: "Prize places · top 20 by ASI PowerPool alphas",
      tone: "gold",
      empty: "No ASI PowerPool alphas yet.",
      rows: ranked.slice(0, 20),
    },
    { id: "rest", title: "Ranked 21 and below", tone: "plain", rows: ranked.slice(20) },
    { id: "not-started", title: "No ASI PowerPool alphas yet", tone: "grey", rows: notYet },
  ];
}

/** Counts for the page and card. */
export function asiSummary() {
  return {
    ranked: asiRanked.length,
    qualified: asiRanked.filter(qualifies).length,
    total: latest?.rows.length ?? 0,
    leader: asiRanked[0] ?? null,
  };
}

/** Top researchers per campus in this contest's ranking order. */
export function asiTopByCampus(n = 3) {
  return CAMPUSES.map((campus) => {
    const rows = asiRanked.filter((r) => campus.match.test(r.university));
    return { campus, ranked: rows.length, top: rows.slice(0, n) };
  });
}
