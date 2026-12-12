import Link from "next/link";
import { ArrowRight, Lock, Trophy } from "@/components/icons";
import { MilestoneBadge } from "@/components/MilestoneBadge";
import { TodayMarker } from "@/components/TodayMarker";
import { formatDay, formatDayRange } from "@/lib/format";
import { BASELINE_START, MILESTONES, PERIOD_DAYS, PROGRAMME_START, type Milestone } from "@/lib/milestones";
import { addDays, countOf, getStandings, ruleTarget } from "@/lib/standings";
import { ASI_POWERPOOL, CHINA_ALPHA, type Contest } from "@/lib/contests";

/** One line on where things stand, for the milestone's card. */
function liveLine(m: Milestone): React.ReactNode {
  const s = getStandings(m.id);
  if (!s.asOf) return "Standings from the first daily report";
  if (m.frozen)
    return (
      <span className="text-gold-deep">
        Not updated any more (last data {formatDay(s.asOf)}). Check your own BRAIN profile for your latest numbers.
      </span>
    );
  if (m.ranking) return s.final ? <span className="text-teal">Ended · {countOf(s, "top")} winners named · see the results</span> : `Are you in the top ${m.ranking.winners}?`;
  const [green, onTrack, atRisk, red] = ["green", "ontrack", "atrisk", "red"].map((g) => countOf(s, g));
  const weekly = m.board === "weekly";
  return (
    <>
      <span className="text-teal">
        {green} {weekly ? `completed week ${s.period?.number}` : "eligible"}
      </span>{" "}
      · <span className="text-sky">{onTrack} on track</span> ·{" "}
      {weekly && (
        <>
          <span className="text-amber">{atRisk} at risk</span> ·{" "}
        </>
      )}
      <span className="text-rose">
        {red} {weekly ? "very behind" : "not eligible"}
      </span>
    </>
  );
}

/** Milestones whose pages were taken down (12 Dec): no card, no timeline row. Their data and rules stay in lib/. */
const REMOVED = new Set<string>(["weekly-baseline", "20-day-challenge"]);
/** Milestones whose card the landing page no longer shows (their pages stay). */
const HIDDEN_CARDS = new Set<string>(["low-corr-sprint", ...REMOVED]);
const LIVE_MILESTONES = MILESTONES.filter((m) => !REMOVED.has(m.id));

/** Contests the site shows outside lib/milestones.ts, newest last. */
const CONTESTS: Contest[] = [ASI_POWERPOOL, CHINA_ALPHA];

/** The card for a contest kept in lib/contests.ts. */
function ContestCard({ c }: { c: Contest }) {
  return (
    <Link
      href={`/${c.id}`}
      className="group flex flex-col rounded-2xl border border-gold/40 bg-gold/[0.05] p-6 transition hover:border-gold/70 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex flex-wrap items-center gap-2 text-xl font-semibold tracking-tight text-fg">
          {c.name} <MilestoneBadge badge={{ text: c.badge, tone: "gold" }} />
        </h3>
        <span className="rounded border border-line-2 bg-panel-2 px-2 py-0.5 text-[11px] tabular-nums text-muted">
          {c.dateLabel ?? formatDayRange(c.start, c.end)}
        </span>
      </div>

      <p className="mt-5 flex items-center gap-2 text-4xl font-semibold tracking-tight text-gold">
        <Trophy size={24} />
        {c.reward}
      </p>
      <p className="mt-1 text-sm text-muted">{c.rewardDetail}</p>

      <p className="mt-5 text-[15px] leading-snug text-fg">{c.goal}</p>
      <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
        {c.criteria.map((r) => (
          <li key={r.label} className="flex gap-3">
            <span className="w-16 shrink-0 tabular-nums text-gold">{r.target}</span>
            <span className="text-muted">{r.label}</span>
          </li>
        ))}
      </ul>

      <div className="min-h-5 flex-1" />
      <p className="mt-5 text-xs font-medium text-muted">{c.note}</p>
      <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-gold">
        {c.cta ?? "See the leaderboard"}
        <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

export function MilestoneCards() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {CONTESTS.map((c) => (
        <ContestCard key={c.id} c={c} />
      ))}
      {MILESTONES.filter((m) => !HIDDEN_CARDS.has(m.id)).map((m) => {
        const stakes = !!m.stakes;
        // A milestone that has ended turns teal, the site's colour for "completed".
        const ended = getStandings(m.id).final;
        const accent = ended ? "teal" : "gold";
        const tone = {
          gold: { card: "border-gold/40 bg-gold/[0.05] hover:border-gold/70", text: "text-gold" },
          teal: { card: "border-teal/40 bg-teal/[0.05] hover:border-teal/70", text: "text-teal" },
        }[accent];
        return (
          <Link
            key={m.id}
            href={`/${m.id}`}
            className={`group flex flex-col rounded-2xl border p-6 transition sm:p-7 ${
              stakes ? "border-rose/40 bg-rose/[0.03] hover:border-rose/70" : tone.card
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex flex-wrap items-center gap-2 text-xl font-semibold tracking-tight text-fg">
                {m.name} <MilestoneBadge badge={m.badge} />
              </h3>
              <span className="rounded border border-line-2 bg-panel-2 px-2 py-0.5 text-[11px] tabular-nums text-muted">
                {m.end ? formatDayRange(m.start, m.end) : `From ${formatDay(m.start)}`}
              </span>
            </div>

            <p
              className={`mt-5 flex items-center gap-2 font-semibold tracking-tight ${
                stakes ? "text-2xl text-fg" : `text-4xl ${tone.text}`
              }`}
            >
              {stakes ? <Lock size={20} className="text-rose" /> : <Trophy size={24} />}
              {m.reward}
            </p>
            {stakes ? (
              <>
                <p className="mt-1 text-lg font-semibold text-rose">{m.rewardDetail}</p>
                <p className="mt-1 text-sm text-muted">{m.stakes}</p>
              </>
            ) : (
              <p className="mt-1 text-sm text-muted">{m.rewardDetail}</p>
            )}

            <p className="mt-5 text-[15px] leading-snug text-fg">{m.goal}</p>
            <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              {m.rules.map((r) => (
                <li key={r.metric} className="flex gap-3">
                  <span className={`w-16 shrink-0 tabular-nums ${tone.text}`}>{ruleTarget(r)}</span>
                  <span className="text-muted">
                    {r.label}
                    {r.note?.startsWith("New.") && (
                      <span className="ml-1.5 rounded border border-rose/40 bg-rose/10 px-1 py-px text-[10px] font-semibold uppercase tracking-wide text-rose">
                        New
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>

            <div className="min-h-5 flex-1" />
            <p className={`mt-5 tabular-nums ${m.ranking ? "text-base font-semibold text-fg" : "text-xs font-medium"}`}>
              {liveLine(m)}
            </p>
            <span className={`mt-3 inline-flex items-center gap-1 text-sm font-medium ${tone.text}`}>
              See the leaderboard
              <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** All milestone windows on one axis from the programme start to the last end date. */
export function MilestoneTimeline() {
  const last = [...LIVE_MILESTONES.map((m) => m.end), ...CONTESTS.map((c) => c.end)].reduce<string>((d, e) => (e && e > d ? e : d), PROGRAMME_START);
  const days = Math.round((Date.parse(last) - Date.parse(PROGRAMME_START)) / 86_400_000) + 1;
  const pct = (day: string) => ((Date.parse(day) - Date.parse(PROGRAMME_START)) / 86_400_000 / days) * 100;
  const ticks: string[] = [];
  // 7 Nov, then one tick a week (Sunday) from 22 Nov.
  ticks.push(PROGRAMME_START);
  for (let d = BASELINE_START; d <= last; d = addDays(d, PERIOD_DAYS)) ticks.push(d);

  return (
    <div className="rounded-2xl border border-line bg-panel/60 p-5 sm:p-6">
      <h3 className="text-sm font-semibold text-fg">Timeline</h3>
      <div className="mt-8 space-y-4">
        {LIVE_MILESTONES.map((m, i) => {
          const end = m.end ?? last;
          const left = pct(m.start);
          const width = pct(addDays(end, 1)) - left;
          return (
            <div key={m.id} className="grid items-center gap-x-4 gap-y-1.5 sm:grid-cols-[10rem_1fr]">
              <Link href={`/${m.id}`} className="text-sm text-fg hover:text-gold">
                {m.name}
              </Link>
              <div className="relative h-7 rounded bg-panel-2">
                <div
                  className={`absolute inset-y-0 flex items-center overflow-hidden rounded px-2 text-[11px] font-medium ${
                    m.stakes ? "bg-rose/15 text-rose" : getStandings(m.id).final ? "bg-teal/15 text-teal" : "bg-gold/20 text-gold"
                  } ${m.end ? "" : "rounded-r-none"}`}
                  style={{ left: `${left}%`, width: `${width}%` }}
                >
                  <span className="truncate">
                    {m.end ? formatDayRange(m.start, m.end) : "Checked every week, ongoing"}
                  </span>
                </div>
                <TodayMarker from={PROGRAMME_START} days={days} label={i === 0} />
                {!m.end &&
                  ticks.slice(1).map((t) => (
                    <span key={t} aria-hidden className="absolute inset-y-1 w-px bg-rose/40" style={{ left: `${pct(t)}%` }} />
                  ))}
              </div>
            </div>
          );
        })}
        {/* Contests from lib/contests.ts. */}
        {CONTESTS.map((c, i) => (
          <div key={c.id} className="grid items-center gap-x-4 gap-y-1.5 sm:grid-cols-[10rem_1fr]">
            <Link href={`/${c.id}`} className="text-sm text-fg hover:text-gold">
              {c.name.replace(/^NST /, "").replace("Region Thematic ", "")}
            </Link>
            <div className="relative h-7 rounded bg-panel-2">
              <div
                className="absolute inset-y-0 flex items-center overflow-hidden rounded bg-gold/20 px-2 text-[11px] font-medium text-gold"
                style={{ left: `${pct(c.start)}%`, width: `${pct(addDays(c.end, 1)) - pct(c.start)}%` }}
              >
                <span className="truncate">{c.dateLabel ?? formatDayRange(c.start, c.end)}</span>
              </div>
              <TodayMarker from={PROGRAMME_START} days={days} label={LIVE_MILESTONES.length === 0 && i === 0} />
            </div>
          </div>
        ))}
      </div>

      {/* Date axis, aligned with the bars. */}
      <div className="mt-3 grid sm:grid-cols-[10rem_1fr] sm:gap-x-4">
        <span className="hidden sm:block" />
        <div className="relative h-5">
          {ticks.map((t, i) => (
            <span
              key={t}
              className={`absolute top-1 -translate-x-1/2 whitespace-nowrap text-[10px] tabular-nums text-dim first:translate-x-0 ${
                i % 2 ? "hidden sm:block" : ""
              }`}
              style={{ left: `${pct(t)}%` }}
            >
              {formatDay(t)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
