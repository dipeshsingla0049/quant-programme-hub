import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ArrowUpRight, CheckCircle, Trophy } from "@/components/icons";
import { CHINA_ALPHA as c } from "@/lib/contests";
import { BRAIN_URL } from "@/lib/milestones";

export const metadata: Metadata = { title: c.name };

/** The NST-only China challenge. BRAIN's report has no China column, so there's no leaderboard here: the WorldQuant one is the source. */
export default function ChinaAlphaPage() {
  return (
    <>
      <PageHeader eyebrow={`New contest · ${c.dateLabel}`} title={c.name} description={c.goal} meta={c.note} />

      {/* Where to check standings: the WorldQuant China leaderboard, not this site. */}
      <section
        aria-labelledby="ir-banner"
        className="mb-12 rounded-2xl border-2 border-gold/60 bg-gold/[0.1] px-6 py-8 sm:px-10 sm:py-10"
      >
        <p className="text-[11px] uppercase tracking-[0.14em] text-gold">Your standing</p>
        <h2 id="ir-banner" className="mt-3 max-w-4xl text-3xl font-semibold leading-tight tracking-tight text-fg sm:text-4xl">
          Check your <span className="text-gold">After-cost combo IR</span> directly on the WorldQuant BRAIN China
          leaderboard
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-muted sm:text-base">
          There's no leaderboard on this site for this challenge. Open the China competition leaderboard on WorldQuant
          BRAIN and look at your after-cost combo IR: it's the best proxy for your rank while the competition runs.
        </p>
        <a
          href={BRAIN_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold px-5 text-sm font-semibold text-ink transition hover:bg-fg"
        >
          Open WorldQuant BRAIN <ArrowUpRight size={16} />
        </a>
        <p className="mt-4 text-sm text-dim">For reference: IR 0.1 ≈ Sharpe 1.58.</p>
      </section>

      <section aria-labelledby="winners-title" className="grid gap-4 pb-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gold/40 bg-gold/[0.05] p-6 sm:p-7">
          <h2 id="winners-title" className="text-lg font-semibold tracking-tight text-fg">
            How winners are decided
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            The final ranking is on <span className="text-fg">out-of-sample performance</span>, which is revealed only
            after the competition ends on 4 January.
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            During the competition, use the after-cost combo IR on the China leaderboard as your proxy. It's in-sample,
            so a high number alone won't guarantee a win. Alphas that hold up out of sample will.
          </p>
          <h3 className="mt-6 text-sm font-semibold text-fg">Prizes (USD), top 3</h3>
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
          <h2 className="text-lg font-semibold tracking-tight text-fg">Rules</h2>
          <p className="mt-2 text-sm text-muted">All 4 are mandatory.</p>
          <ul className="mt-5 space-y-5">
            {c.criteria.map((r) => (
              <li key={r.label}>
                <p className="flex items-baseline gap-3">
                  <span className="w-24 shrink-0 whitespace-nowrap text-2xl font-semibold tabular-nums text-gold">{r.target}</span>
                  <span className="text-[15px] text-fg">{r.label}</span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted sm:pl-27">{r.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="tips-title" className="pb-20">
        <div className="rounded-2xl border border-line bg-panel/60 p-6 sm:p-7">
          <h2 id="tips-title" className="text-lg font-semibold tracking-tight text-fg">
            Tips to do well out of sample
          </h2>
          <ul className="mt-5 grid gap-x-8 gap-y-4 md:grid-cols-2">
            {c.tips?.map((t) => (
              <li key={t} className="flex items-start gap-3 text-[15px] leading-relaxed text-fg">
                <CheckCircle size={18} className="mt-1 shrink-0 text-teal" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
