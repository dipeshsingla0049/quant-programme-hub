import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Trophy } from "@/components/icons";
import { ASI_POWERPOOL as c } from "@/lib/contests";
import { formatDay, formatDayRange } from "@/lib/format";
import { MilestoneBoard } from "@/components/MilestoneBoard";
import { Legend } from "@/components/MilestoneView";
import { asiGroups, asiReportDate, asiSummary } from "@/lib/asiPowerpool";

export const metadata: Metadata = { title: c.name };

export default function AsiPowerPoolPage() {
  const summary = asiSummary();
  return (
    <>
      <PageHeader
        eyebrow={`New contest · ${formatDayRange(c.start, c.end)}`}
        title={c.name}
        description={c.goal}
        meta={c.note}
      />

      <section aria-labelledby="ranking-title" className="grid gap-4 pb-12 lg:grid-cols-2">
        <div className="rounded-2xl border border-gold/40 bg-gold/[0.05] p-6 sm:p-7">
          <h2 id="ranking-title" className="text-lg font-semibold tracking-tight text-fg">
            How ranking works
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Whoever submits the maximum number of ASI Region Thematic PowerPool alphas between{" "}
            {formatDayRange(c.start, c.end)} ranks highest, as long as all three qualifying criteria are met.
          </p>
          <h3 className="mt-6 text-sm font-semibold text-fg">Prizes (USD)</h3>
          <ul className="mt-3 divide-y divide-line border-y border-line text-sm">
            {c.prizes.map((p) => (
              <li key={p.place} className="flex items-center justify-between py-2.5">
                <span className="text-muted">{p.place}</span>
                <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums text-gold">
                  <Trophy size={14} /> {p.amount}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-panel/60 p-6 sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-fg">Qualifying criteria</h2>
          <p className="mt-2 text-sm text-muted">All 3 are mandatory.</p>
          <ul className="mt-5 space-y-5">
            {c.criteria.map((r) => (
              <li key={r.label}>
                <p className="flex items-baseline gap-3">
                  <span className="w-36 shrink-0 whitespace-nowrap text-2xl font-semibold tabular-nums text-gold">{r.target}</span>
                  <span className="text-[15px] text-fg">{r.label}</span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted sm:pl-39">{r.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="aqp-title" className="pb-6">
        <div className="rounded-2xl border border-line bg-panel/60 p-6 sm:p-7">
          <h2 id="aqp-title" className="text-lg font-semibold tracking-tight text-fg">
            What is AQP?
          </h2>
          <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-muted">
            The Alpha Quality Project lets you tag the alphas you believe are high quality. Unique alphas with good
            descriptions can also win separate prizes.
          </p>
        </div>
      </section>

      <section id="standings" aria-labelledby="board-title" className="scroll-mt-24 pb-20">
        <h2 id="board-title" className="text-2xl font-semibold tracking-tight text-fg sm:text-[28px]">
          Leaderboard
        </h2>
        {!asiReportDate ? (
          <p className="mt-6 rounded-xl border border-dashed border-line-2 bg-panel/40 px-5 py-10 text-center text-muted">
            The first standings appear with the first ASI PowerPool report.
          </p>
        ) : (
          <>
            <p className="mt-2 mb-6 text-sm leading-relaxed text-muted">
              Standings with data up to {formatDay(asiReportDate, true)}, counting from 28 Nov. Ranked by ASI PowerPool
              alphas; a tie goes to the lower average production correlation of all your alphas.{" "}
              {summary.ranked} ranked · {summary.qualified} meet all 3 criteria so far. Search your name to see exactly what
              you still need.
            </p>
            <Legend
              items={[
                ["gold", "Prize places", "The top 20 who meet all 3 criteria, by ASI PowerPool alphas: 1st $200, 2nd $150, 3rd $100, 4th–10th $50, 11th–20th $25. Places no one holds yet are shown as open."],
                ["plain", "Qualified · ranked 21 and below", "All 3 criteria met, outside the top 20."],
                ["yellow", "Not qualified yet", "Numbered by ASI PowerPool alphas within this group, below every prize place. Can't win until you reach 10,000 sims and 3 AQP USA alphas."],
                ["red", "Broke a rule", "Avg prod corr 0.75 or higher, or AQP alphas' prod corr 0.6 or higher. Not ranked until it's back below."],
                ["grey", "Not started", "No ASI PowerPool alphas yet."],
              ]}
            />
            <MilestoneBoard
              groups={asiGroups()}
              ranked
              scoreLabel="ASI PP alphas"
              columns={[
                { label: "Avg prod corr", target: "< 0.75" },
                { label: "Simulations", target: "≥ 10,000", of: 10_000 },
                { label: "AQP USA alphas", target: "≥ 3", of: 3 },
                { label: "AQP prod corr", target: "< 0.6" },
              ]}
              lastPeriodLabel={null}
            />
            <p className="mt-4 text-xs leading-relaxed text-dim">
              The report gives the average production correlation of your AQP-tagged USA alphas, so the site checks that
              average; each of the 3 must be below 0.6, so check every alpha on BRAIN.
            </p>
          </>
        )}
      </section>
    </>
  );
}
