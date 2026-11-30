import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Trophy } from "@/components/icons";
import { ASI_POWERPOOL as c } from "@/lib/contests";
import { formatDayRange } from "@/lib/format";

export const metadata: Metadata = { title: c.name };

export default function AsiPowerPoolPage() {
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

      <section className="pb-20">
        <p className="rounded-xl border border-dashed border-line-2 bg-panel/40 px-5 py-6 text-sm leading-relaxed text-muted">
          There is no leaderboard for this contest on the site yet: the daily BRAIN partnership report doesn't show
          how many of your alphas are ASI Region Thematic PowerPool alphas. Check your submissions on BRAIN.
        </p>
      </section>
    </>
  );
}
