import { EligibilityCriteria } from "@/components/EligibilityCriteria";
import { ArrowRight, ArrowUpRight, Clock, Lock, Trophy } from "@/components/icons";
import { MilestoneBadge } from "@/components/MilestoneBadge";
import { MilestoneBoard, type BoardColumn } from "@/components/MilestoneBoard";
import { PageHeader } from "@/components/PageHeader";
import { WindowCountdown } from "@/components/WindowCountdown";
import { formatDay, formatDayRange } from "@/lib/format";
import { BRAIN_URL, getMilestone, type Milestone, type MilestoneId, type Rule } from "@/lib/milestones";
import {
  countOf,
  getStandings,
  paceFor,
  ruleTarget,
  trackedRules,
  type Tone,
} from "@/lib/standings";

const METRIC_LABEL: Record<string, string> = { avgProdCorr: "Avg prod corr", submissionDays: "Days" };

function columnFor(rule: Rule): BoardColumn {
  return { label: rule.short, target: ruleTarget(rule), of: rule.op === ">=" ? rule.value : undefined };
}

function Fact({ label, children, tone = "plain" }: { label: string; children: React.ReactNode; tone?: "plain" | "gold" | "rose" }) {
  const styles = {
    plain: "border-line bg-panel/60",
    gold: "border-gold/40 bg-gold/[0.06]",
    rose: "border-rose/30 bg-rose/[0.04]",
  }[tone];
  return (
    <div className={`flex min-w-0 flex-col rounded-xl border p-5 sm:p-6 ${styles}`}>
      <p className="text-[11px] uppercase tracking-[0.12em] text-dim">{label}</p>
      <div className="mt-3 flex-1">{children}</div>
    </div>
  );
}

function JumpLinks({ links }: { links: [string, string][] }) {
  return (
    <nav aria-label="On this page" className="mb-8 flex flex-wrap gap-2">
      {links.map(([href, label]) => (
        <a
          key={href}
          href={href}
          className="inline-flex min-h-11 items-center rounded-lg border border-line-2 bg-panel/60 px-4 text-sm text-fg transition hover:border-gold/60 hover:text-gold"
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

const SWATCH: Record<Tone, string> = {
  green: "border-teal bg-teal/15",
  blue: "border-sky bg-sky/10",
  yellow: "border-amber-bright bg-amber-bright/25",
  red: "border-rose bg-rose/15",
  gold: "border-amber-bright bg-amber-bright/40",
  plain: "border-line-2 bg-panel",
  grey: "border-line-2 bg-panel-2",
};

/** What each colour on the board means. */
export function Legend({ items }: { items: [Tone, string, string][] }) {
  return (
    <ul className={`mb-6 grid gap-2 text-sm sm:grid-cols-2 ${items.length > 4 ? "xl:grid-cols-5" : "xl:grid-cols-4"}`}>
      {items.map(([tone, title, text]) => (
        <li key={title} className="flex gap-3 rounded-lg border border-line bg-panel/60 p-3">
          <span aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 rounded border-2 ${SWATCH[tone]}`} />
          <span>
            <span className="font-semibold text-fg">{title}</span>
            <span className="block text-xs leading-relaxed text-muted">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * First thing on a frozen milestone's page: the standings won't be updated,
 * check your own BRAIN profile, and the rules that still apply.
 */
function FrozenNotice({ m, asOf }: { m: Milestone; asOf: string | null }) {
  return (
    <section
      aria-labelledby="frozen-title"
      className="mb-10 rounded-2xl border-2 border-amber-bright/60 bg-amber-bright/10 p-6 sm:p-8"
    >
      <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-deep">
        <Clock size={14} /> This page is no longer updated
      </p>
      <h2 id="frozen-title" className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
        Check your own BRAIN profile for your latest numbers
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-[15px]">
        The leaderboard on this page will not be updated again
        {asOf ? <> and stays as it was with data up to {formatDay(asOf, true)}</> : null}. Your submission days,
        simulations, correlations and alpha limits from now on are on your own profile on the BRAIN platform: track them
        there yourself.
      </p>
      <a
        href={BRAIN_URL}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-gold/60 bg-gold/10 px-4 text-sm font-semibold text-gold transition hover:bg-gold/20"
      >
        Open your BRAIN profile <ArrowUpRight size={14} />
      </a>

      <div className="mt-8 border-t border-amber-bright/40 pt-6">
        <h3 className="text-lg font-semibold text-fg">The rules still apply. Keep these in mind:</h3>
        <p className="mt-1 text-sm text-muted">{m.goal}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {m.rules.map((r) => (
            <li key={r.metric} className="rounded-lg border border-line-2 bg-ink/60 p-4">
              <p className="whitespace-nowrap text-2xl tabular-nums text-gold">{ruleTarget(r)}</p>
              <p className="mt-1 text-sm leading-snug text-fg">{r.label}</p>
            </li>
          ))}
        </ul>
        <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-fg marker:text-gold">
          {m.frozen!.reminders.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Full page for one November milestone: window, reward, criteria and leaderboard. */
export function MilestoneView({ id }: { id: MilestoneId }) {
  const m = getMilestone(id);
  const windowText = m.end ? formatDayRange(m.start, m.end) : `From ${formatDay(m.start)}`;
  const winners = m.ranking?.winners;
  const s = getStandings(id);
  const period = s.period;
  const prize = m.reward.replace(" each", "");
  const rules = trackedRules(m);
  const count = (g: string) => countOf(s, g);

  // The "right now" box.
  let now: React.ReactNode;
  if (!s.asOf) {
    now = (
      <p className="text-sm leading-relaxed text-muted">
        Standings start with the first daily report, covering {formatDay(m.start)}.
      </p>
    );
  } else if (m.board === "ranked" && s.final) {
    const top = s.groups.find((g) => g.id === "top")?.rows ?? [];
    now = (
      <>
        <p className="text-3xl font-semibold tracking-tight text-fg">Challenge ended</p>
        <p className="mt-2 text-sm text-muted">
          {top.length} winners · {m.reward} · closed {formatDay(m.end!)}
        </p>
        {top.length > 0 && (
          <p className="mt-1 text-sm text-muted">
            Winning avg prod corr: {top[0].score} to {top.at(-1)!.score}
          </p>
        )}
        <a href="#winners" className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-gold hover:text-fg">
          See the winners <ArrowRight size={14} />
        </a>
      </>
    );
  } else if (m.board === "ranked") {
    now = (
      <>
        <p className="text-3xl font-semibold tracking-tight text-fg">Are you in the top {winners}?</p>
        {s.cutoff && (
          <p className="mt-2 text-sm text-muted">
            Cut-off right now: {METRIC_LABEL[m.ranking!.metric] ?? m.ranking!.metric} {s.cutoff}
          </p>
        )}
        <p className="mt-1 text-sm text-muted">
          {count("top") + count("rest")} with {m.ranking!.winAlphas}+ alphas · {count("below-min")} under {m.ranking!.winAlphas}
        </p>
        <p className="mt-2 text-sm font-semibold text-gold">Minimum {m.ranking!.winAlphas} alphas to win</p>
        <a href="#standings" className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-gold hover:text-fg">
          Find yourself in the leaderboard <ArrowRight size={14} />
        </a>
      </>
    );
  } else {
    const weekly = m.board === "weekly";
    now = (
      <>
        <p className="text-4xl font-semibold tabular-nums text-fg">
          {count("green")}
          {weekly && <span className="text-xl text-dim"> / {s.total}</span>}
        </p>
        <p className="mt-1 text-sm text-muted">{weekly ? `completed week ${period?.number}` : `eligible for ${prize} so far`}</p>
        <p className="mt-3 text-sm">
          <span className="font-medium text-sky">{count("ontrack")} on track</span>
          {weekly && (
            <>
              <span className="text-dim"> · </span>
              <span className="font-medium text-amber">{count("atrisk")} at risk</span>
            </>
          )}
          <span className="text-dim"> · </span>
          <span className="font-medium text-rose">
            {count("red")} {weekly ? "very behind or breaking a rule" : "not eligible right now"}
          </span>
        </p>
        {weekly && period && (
          <p className="mt-2 text-xs text-dim">
            Week {period.number}: {formatDayRange(period.start, period.end)} ·{" "}
            {s.periodDay ? <>data up to day {s.periodDay} of {period.length}</> : <>new week, starts {formatDay(period.start)}</>}
          </p>
        )}
      </>
    );
  }

  const ruleOf = (metric: string) => rules.find((r) => r.metric === metric);
  let legend: [Tone, string, string][] = [];
  if (m.board === "weekly" && period && s.periodDay !== null) {
    const days = paceFor(ruleOf("periodSubmissionDays")!, Math.max(0, s.periodDay - 1), period.length);
    const sims = paceFor(ruleOf("periodSimulations")!, Math.max(0, s.periodDay - 1), period.length);
    const target = ruleOf("periodSubmissionDays")!.value;
    legend = [
      ["green", `Completed week ${period?.number}`, "Every rule met for this week."],
      [
        "blue",
        "On track",
        s.periodDay
          ? `Keeping pace (day ${s.periodDay} of ${period.length}: at least ${days ? `${days} ${days === 1 ? "day" : "days"} and ` : ""}${sims.toLocaleString("en-US")} simulations so far), no rule broken.`
          : `New week from ${formatDay(period.start)}: everyone starts from zero. No rule broken.`,
      ],
      [
        "yellow",
        "At risk",
        period.number > 1
          ? `Behind pace with ${target} days still reachable, or keeping pace but missed week ${period.number - 1}. Catch up before the week ends.`
          : `Behind pace, but ${target} days are still reachable. Catch up before the week ends.`,
      ],
      [
        "red",
        "Very behind or breaking a rule",
        `No activity this week, can't reach ${target} days, avg prod corr 0.8 or higher, or more than 4 data fields or 8 operators per alpha.${period.number > 1 ? ` Also anyone behind pace who missed week ${period.number - 1}.` : ""}`,
      ],
    ];
  } else if (m.board === "target") {
    legend = [
      ["green", `Eligible for ${prize}`, "20 days, self-corr below 0.7, at most 4 data fields and 8 operators per alpha."],
      ["blue", "On track", `Still time to reach 20 days by ${formatDay(m.end!)}, no limit broken.`],
      ["red", "Not eligible right now", "Self-corr 0.7 or higher, more than 4 data fields or 8 operators, or 20 days no longer reachable."],
      ["grey", "Not started", "No alphas submitted yet."],
    ];
  } else if (m.board === "ranked") {
    legend = [
      [
        "gold",
        `Top ${winners}`,
        `Lowest avg prod corr among everyone with ${m.ranking!.winAlphas}+ alphas, at most 4 data fields and 8 operators per alpha. ${s.final ? `${prize} winners.` : `Potential ${prize} winners.`}`,
      ],
      ["plain", `${m.ranking!.winAlphas}+ alphas · ranked ${winners! + 1} and below`, `Within the rules, outside the top ${winners}.`],
      [
        "yellow",
        `Under ${m.ranking!.winAlphas} alphas`,
        `${m.ranking!.minAlphas}–${m.ranking!.winAlphas - 1} alphas, by lowest avg prod corr. Always below everyone with ${m.ranking!.winAlphas}+. Can't win until you reach ${m.ranking!.winAlphas}.`,
      ],
      s.final
        ? ["red", "Broke a rule", "More than 4 data fields or 8 operators per alpha. Not ranked."]
        : ["red", "Can't win right now", "More than 4 data fields or 8 operators per alpha. Not ranked until both are back within the limit."],
      ["grey", "Not ranked yet · Not started", `Fewer than ${m.ranking!.minAlphas} alphas, or none yet.`],
    ];
  }
  const rankingIsRule = rules.some((r) => r.metric === m.ranking?.metric);
  /** Named winners, once a ranked challenge has closed. */
  const winnersList = m.board === "ranked" && s.final ? (s.groups.find((g) => g.id === "top")?.rows ?? []) : [];
  const alphasCol = rules.findIndex((r) => r.metric === "submissions");
  const alphasOf = (w: (typeof winnersList)[number]) => (alphasCol >= 0 ? w.checks[alphasCol]?.value : "—");

  return (
    <>
      <PageHeader
        eyebrow={`November milestone · ${windowText}`}
        title={
          <>
            {m.name} <MilestoneBadge badge={m.badge} size="lg" />
          </>
        }
        description={m.summary}
        meta={
          m.frozen ? (
            <>{s.asOf ? <>Last standings with data up to {formatDay(s.asOf, true)}. </> : null}Not updated any more.</>
          ) : s.asOf ? (
            s.final ? (
              <>Final standings with data up to {formatDay(s.asOf, true)}.</>
            ) : (
              <>Standings with data up to {formatDay(s.asOf, true)}. Updated daily.</>
            )
          ) : (
            <>Standings update daily from 7 Nov.</>
          )
        }
      />

      {m.frozen && <FrozenNotice m={m} asOf={s.asOf} />}

      <JumpLinks
        links={[
          ...(winnersList.length ? ([["#winners", "Winners"]] as [string, string][]) : []),
          ["#criteria", "Criteria"],
          ["#standings", "Leaderboard"],
        ]}
      />

      <section aria-label="Key facts" className="grid gap-4 md:grid-cols-3">
        <Fact label="Window">
          <p className="mb-4 text-lg font-medium text-fg">{windowText}</p>
          <WindowCountdown start={m.start} end={m.end} />
        </Fact>
        {m.stakes ? (
          <Fact label="What's at stake" tone="rose">
            <p className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-fg">
              <Lock size={20} className="text-rose" /> {m.reward}
            </p>
            <p className="mt-1 text-lg font-semibold text-rose">{m.rewardDetail}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{m.stakes}</p>
          </Fact>
        ) : (
          <Fact label="Reward" tone="gold">
            <p className="flex items-center gap-2 text-4xl font-semibold tracking-tight text-gold">
              <Trophy size={24} /> {m.reward}
            </p>
            <p className="mt-2 text-sm text-fg">{m.rewardDetail}</p>
          </Fact>
        )}
        <Fact label={s.final && m.board === "ranked" ? "Result" : m.frozen && s.asOf ? `Last update · ${formatDay(s.asOf)}` : "Right now"}>{now}</Fact>
      </section>

      {winnersList.length > 0 && (
        <section id="winners" aria-labelledby="winners-title" className="mt-12 scroll-mt-40 rounded-2xl border border-gold/40 bg-gold/[0.05] p-6 sm:p-8 2xl:scroll-mt-24">
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-gold">
            <Trophy size={14} /> Final results · {windowText}
          </p>
          <h2 id="winners-title" className="mt-2 text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
            <span className="text-gold">{prize}</span> Challenge winners
          </h2>
          <p className="mt-2 text-sm text-muted">
            Congratulations to the top {winnersList.length}: the lowest average production correlation with{" "}
            {m.ranking!.winAlphas}+ alphas, within the data field and operator limits. {m.reward}.
          </p>
          <ol className="mt-6 grid gap-2">
            {winnersList.map((w) => (
              <li
                key={w.alias}
                className={`flex items-center gap-4 rounded-lg border px-4 py-3 ${
                  (w.position ?? 99) <= 3 ? "border-gold/50 bg-gold/[0.08]" : "border-line-2 bg-panel/60"
                }`}
              >
                <span className={`w-7 shrink-0 text-lg font-semibold tabular-nums ${(w.position ?? 99) <= 3 ? "text-gold" : "text-dim"}`}>
                  {String(w.position).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-fg">{w.name}</span>
                  <span className="block truncate text-xs text-dim">{w.university}</span>
                </span>
                <span className="hidden shrink-0 text-xs tabular-nums text-dim sm:block">{alphasOf(w)} alphas</span>
                <span className="shrink-0 text-right text-lg font-semibold tabular-nums text-gold">
                  {w.score}
                  <span className="block text-[10px] font-normal uppercase tracking-[0.12em] text-dim">avg prod corr</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <EligibilityCriteria
        id="criteria-title"
        title={m.ranking?.metric === "avgProdCorr" ? "Qualify, then go low" : "Meet all of these"}
        rules={m.rules.map((r) => ({ value: ruleTarget(r), label: r.label, note: r.note }))}
        className="mt-12 scroll-mt-40 2xl:scroll-mt-24"
        sectionId="criteria"
      />
      {m.ranking?.metric === "avgProdCorr" && (
        <>
          <p className="mt-4 rounded-xl border border-gold/50 bg-amber-bright/15 px-5 py-4 text-base font-semibold text-gold-deep">
            🏆 Minimum {m.ranking.winAlphas} alphas to win. Only researchers with {m.ranking.winAlphas} or more alphas
            can take a top {m.ranking.winners} place.
          </p>
          <p className="mt-3 text-sm text-muted">
            Researchers with {m.ranking.winAlphas} or more alphas, at most 4 data fields and at most 8 operators per
            alpha are ranked first, lowest average production correlation on top. Only after all of them come
            researchers with {m.ranking.minAlphas}–{m.ranking.winAlphas - 1} alphas, also lowest average production
            correlation first, however low their correlation is. Ties go to the researcher with more simulations. More
            than 4 data fields or 8 operators means you can&apos;t win.
          </p>
        </>
      )}

      <section id="standings" aria-labelledby="standings-title" className="mt-16 scroll-mt-40 2xl:scroll-mt-24">
        <h2 id="standings-title" className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
          {m.frozen ? "Last leaderboard (not updated)" : "Leaderboard"}
        </h2>
        {!s.asOf ? (
          <p className="mt-6 rounded-xl border border-dashed border-line-2 bg-panel/40 px-5 py-10 text-center text-muted">
            The first standings appear after the {formatDay(m.start)} report is in.
          </p>
        ) : (
          <>
            <p className="mt-2 mb-6 text-sm text-muted">
              {s.final ? "Final standings" : "Standings"} with data up to {formatDay(s.asOf, true)}.
              {m.board === "weekly" && period && <> Week {period.number} ({formatDayRange(period.start, period.end)}) so far.</>}{" "}
              {s.final
                ? "Search your name to find your final place."
                : m.frozen
                  ? "This leaderboard is not updated any more: search your name to see where you stood then, and check your own BRAIN profile for where you stand now."
                  : "Search your name to see exactly what you still need."}
            </p>
            <Legend items={legend} />
            <MilestoneBoard
              groups={s.groups}
              ranked={m.board === "ranked"}
              scoreLabel={m.ranking && !rankingIsRule ? (METRIC_LABEL[m.ranking.metric] ?? m.ranking.metric) : null}
              columns={rules.map(columnFor)}
              lastPeriodLabel={m.board === "weekly" && period && period.number > 1 ? `Week ${period.number - 1}` : null}
            />
          </>
        )}
      </section>

    </>
  );
}
