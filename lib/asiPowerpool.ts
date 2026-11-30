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
import type { Check, Group, OpenPrize, Standing } from "./standings";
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

/** Prize places: 1st $200, 2nd $150, 3rd $100, 4th–10th $50 each, 11th–20th $25 each. */
const PRIZE_BANDS: OpenPrize[] = [
  { from: 1, to: 1, amount: "$200" },
  { from: 2, to: 2, amount: "$150" },
  { from: 3, to: 3, amount: "$100" },
  { from: 4, to: 10, amount: "$50" },
  { from: 11, to: 20, amount: "$25" },
];

/** Prize for a place, 1-based; null outside the top 20. */
export function prizeFor(place: number): string | null {
  return PRIZE_BANDS.find((b) => place >= b.from && place <= b.to)?.amount ?? null;
}

/** The prize places no one holds when `taken` people qualify, band by band. */
function openPrizes(taken: number): OpenPrize[] {
  return PRIZE_BANDS.filter((b) => b.to > taken).map((b) => ({ ...b, from: Math.max(b.from, taken + 1) }));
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
      ? { value: "—", state: "na", naReason: "no AQP-tagged USA alphas yet" }
      : { value: fmt(r.usaAqpCorr, 3), state: r.usaAqpCorr < LIMITS.aqpCorr ? "pass" : "fail" },
  ];
}

/** What's still missing to qualify, e.g. "needs 7,200 more simulations · 3 more AQP-tagged USA alphas". */
function missing(r: AsiRow): string[] {
  const out: string[] = [];
  if (r.simulations < LIMITS.simulations) out.push(`${fmt(LIMITS.simulations - r.simulations)} more sims`);
  if (r.aqpTagged < LIMITS.aqp) out.push(`${LIMITS.aqp - r.aqpTagged} more AQP USA ${LIMITS.aqp - r.aqpTagged === 1 ? "alpha" : "alphas"}`);
  const fixes: string[] = [];
  if (r.avgProdCorr !== null && r.avgProdCorr >= LIMITS.prodCorr) fixes.push("avg prod corr below 0.75");
  if (r.usaAqpCorr !== null && r.usaAqpCorr >= LIMITS.aqpCorr) fixes.push("AQP prod corr below 0.6");
  return [...(out.length ? [`needs ${out.join(" and ")}`] : []), ...fixes];
}

const sentence = (parts: string[]) => {
  const s = parts.join(" · ");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** A limit already broken: avg prod corr 0.75 or higher, or the AQP alphas' prod corr 0.6 or higher. */
export function brokeRule(r: AsiRow): boolean {
  return (r.avgProdCorr !== null && r.avgProdCorr >= LIMITS.prodCorr) || (r.usaAqpCorr !== null && r.usaAqpCorr >= LIMITS.aqpCorr);
}

function standing(r: AsiRow, position: number | null, needed: string, good = false): Standing {
  return {
    alias: r.alias,
    name: r.name,
    university: r.university,
    tier: r.tier,
    position,
    score: fmt(r.ppAlphas),
    checks: checks(r),
    flags: [],
    needed,
    good,
    lastPeriod: null,
  };
}

/**
 * The leaderboard groups for MilestoneBoard, like the Low-Corr Sprint's:
 * everyone who meets all 3 criteria comes first (top 20 in gold, then the
 * rest), then everyone still short of a target, by ASI PowerPool alphas;
 * someone who broke a limit can't win right now, and people with no ASI
 * PowerPool alpha yet sit at the bottom.
 */
export function asiGroups(): Group[] {
  const qualified = asiRanked.filter(qualifies);
  const notYet = asiRanked.filter((r) => !qualifies(r) && !brokeRule(r));
  const broke = asiRanked.filter(brokeRule);
  const noAlpha = (latest?.rows ?? []).filter((r) => r.ppAlphas === 0).sort((a, b) => a.name.localeCompare(b.name));

  // Qualified people hold the places, and the prizes, in order.
  const placed = qualified.map((r, i) => {
    const place = i + 1;
    const prize = prizeFor(place);
    const s = standing(r, place, prize ? "Potential Winner" : "Qualified · outside the top 20", !!prize);
    return prize ? { ...s, prize: { place, amount: prize } } : s;
  });
  // Everyone else is numbered within their own group, so no one reads as 2nd place without qualifying.
  const waiting = notYet.map((r, i) => standing(r, i + 1, `${sentence(missing(r))}. Can't win until you meet all 3`));

  return [
    {
      id: "top",
      title: "Prize places · top 20 who meet all 3 criteria · most ASI PowerPool alphas",
      tone: "gold",
      rows: placed.slice(0, 20),
      openPrizes: openPrizes(qualified.length),
    },
    { id: "rest", title: "All 3 criteria met · ranked 21 and below", tone: "plain", rows: placed.slice(20) },
    {
      id: "below-min",
      title: "Not qualified yet · no prize place until all 3 are met · most ASI PowerPool alphas",
      tone: "yellow",
      rows: waiting,
    },
    {
      id: "ruled-out",
      title: "Broke a rule",
      tone: "red",
      rows: broke.map((r) => standing(r, null, `${sentence(missing(r))} to be ranked and win`)),
    },
    {
      id: "not-started",
      title: "No ASI PowerPool alphas yet",
      tone: "grey",
      rows: noAlpha.map((r) => standing(r, null, "Submit an ASI PowerPool alpha to be ranked")),
    },
  ];
}

/** Counts for the page and card. */
export function asiSummary() {
  return {
    ranked: asiRanked.filter((r) => !brokeRule(r)).length,
    broke: asiRanked.filter(brokeRule).length,
    qualified: asiRanked.filter(qualifies).length,
    total: latest?.rows.length ?? 0,
    leader: asiRanked[0] ?? null,
  };
}

/** Top researchers per campus in the board's order: qualified first, then not qualified yet; rule-breakers left out. */
export function asiTopByCampus(n = 3) {
  const order = [...asiRanked.filter(qualifies), ...asiRanked.filter((r) => !qualifies(r) && !brokeRule(r))];
  return CAMPUSES.map((campus) => {
    const rows = order.filter((r) => campus.match.test(r.university));
    return { campus, ranked: rows.length, top: rows.slice(0, n) };
  });
}
