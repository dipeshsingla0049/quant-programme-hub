import Link from "next/link";
import { ArrowRight, Briefcase, MapPin, Trophy } from "@/components/icons";
import { MilestoneCards, MilestoneTimeline } from "@/components/MilestoneOverview";
import type { Opportunity } from "@/lib/types";
import { SectionHeading } from "@/components/SectionHeading";
import { TopPerformers } from "@/components/TopPerformers";
import { getRewardsProgramme } from "@/lib/data";
import { formatDay } from "@/lib/format";
import { asiReportDate } from "@/lib/asiPowerpool";

const OPPORTUNITY_ICON: Record<Opportunity["id"], typeof MapPin> = {
  "goa-trip": MapPin,
  "qrap-elective": Briefcase,
};

export default async function HomePage() {
  const programme = await getRewardsProgramme();

  return (
    <>
      {/* Top performers on each campus */}
      <section aria-labelledby="top-title" className="pb-14 pt-10 sm:pb-20 sm:pt-20">
        <p className="text-[11px] uppercase tracking-[0.14em] text-gold">Quant Research Hub</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 id="top-title" className="text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
              Top performers
            </h1>
            <p className="mt-2 text-sm font-medium text-gold">ASI Region Thematic PowerPool Challenge</p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">
              The top 3 on each campus by ASI PowerPool alphas submitted since 28 November. A tie goes to the lower
              average production correlation of all their alphas.
            </p>
          </div>
          <span className="rounded border border-line-2 bg-panel-2 px-2 py-0.5 text-[11px] tabular-nums text-muted">
            {asiReportDate ? `Data up to ${formatDay(asiReportDate, true)}` : "First report: Nov 28"}
          </span>
        </div>
        <div className="mt-6 sm:mt-8">
          <TopPerformers />
        </div>
      </section>

      {/* December milestones: what to do, by when, for what */}
      <section aria-labelledby="milestones-title" className="border-t border-line pb-20 pt-14 sm:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="milestones-title" className="text-2xl font-semibold tracking-tight text-fg sm:text-[28px]">
              December milestones
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
              Baseline to Stay and the $120 Challenge run from November, and the ASI Region Thematic PowerPool
              Challenge runs 28 November to 20 December. Each has its own window, rules and reward. The ASI
              PowerPool standings update daily. The Baseline to Stay and $120 Challenge pages are no longer updated:
              their rules still apply, so check your own BRAIN profile for your latest numbers.
            </p>
          </div>
        </div>
        <div className="mt-6 space-y-4">
          <MilestoneCards />
          <MilestoneTimeline />
        </div>
      </section>

      {/* Rewards */}
      <section className="border-t border-line pb-20 pt-20">
        <SectionHeading
          title="More opportunities"
          subtitle="Beyond the December milestones."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {programme.opportunities.map((o) => {
            const Icon = OPPORTUNITY_ICON[o.id];
            return (
              <Link
                key={o.id}
                href={`/${o.id}`}
                className="group flex flex-col rounded-xl border border-line bg-panel/60 p-6 transition hover:border-gold/50"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-lg border border-gold/30 bg-gold/10 text-gold">
                  <Icon size={18} />
                </span>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-fg">{o.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{o.summary}</p>
                {o.reward && (
                  <p className="mt-3 inline-flex items-center gap-1.5 self-start rounded-md border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-medium text-gold">
                    <Trophy size={12} /> {o.reward}
                  </p>
                )}
                <div className="min-h-4 flex-1" />
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-gold">
                  {o.criteria.length ? "See criteria" : "To be unlocked"}
                  <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

    </>
  );
}
