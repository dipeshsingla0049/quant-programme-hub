# Quant Research Hub

Central platform for the Newton School of Technology × WorldQuant BRAIN quant programme:
the December milestones with daily standings, rewards and activities.

Built with Next.js 15 (App Router), React 19, TypeScript and Tailwind CSS v4. The site is static:
it changes only when a new daily report is imported and the site is rebuilt.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
```

## Pages

| Route | What it shows |
| --- | --- |
| `/` | December milestones (cards and timeline), other opportunities |
| `/weekly-baseline` | **Baseline to Stay**: minimum every week to keep your account (4 days, 1,500 simulations, ≤ 4 fields and ≤ 8 operators per alpha, avg prod corr < 0.8, all on that week's alphas only). A fresh start from 22 Nov: week 1 is 22–28 Nov, then every 7 days. Green completed this period, blue on track, yellow at risk, red very behind or breaking a rule |
| `/20-day-challenge` | **$120 Challenge**: submit on 20 different days by 31 Dec. Green eligible, blue on track, red not eligible right now, grey not started |
| `/low-corr-sprint` | **Low-Corr Sprint ($50 Challenge)**: 7–21 Nov. Everyone with 2+ alphas ranked by lowest avg prod corr, top 10 in gold; 10 alphas needed to be eligible for $50 |
| `/mumbai-office-visit` | **Sponsored Office Visit (Mumbai)**: top 30 students in the course, on performance up to the end of February, visit the WorldQuant office in Mumbai |
| `/goa-trip` | Sponsored Goa Trip. "To be unlocked" until criteria are added |
| `/qrap-elective` | **QRAP Internship Elective (Jan to May 2027, $2,000–$8,000)**: top 40 from NST-RU and top 30 from NST-ADYPU (2nd and 3rd year), chosen on QCAP performance 40%, December test 40%, interview 20%. Also hosts the BRAIN Genius FAQ (`/master`, `/qrap-internship` and `/faq` redirect here) |
| `/activities` | Calendar grouped by month (`/activities/calendar.ics` is a subscribable feed) |

## Daily update

From 7 Nov 2026 the BRAIN partnership report is cumulative since 7 Nov. Import each day's report:

```bash
npm run import:report -- ~/Downloads/Newton_School_Partnership_Report_20261110.csv
npm run import:report -- "<Google Sheet 'Publish to web' CSV link>" 2026-11-09
```

A report is stored under the **last day its data covers**: BRAIN sends it the morning after, so
`…Report_20261110.csv` becomes `2026-11-09`. A date given as the second argument is used as is;
with no date in the file name it's yesterday (IST). Importing a day again replaces it. Then commit
`data/reports/` and redeploy.

- Only the columns the site needs are stored. **Email addresses and BRAIN user IDs are dropped.**
- To leave someone off the site, add their alias to `data/excluded.json` and re-import the
  latest report.
- Submission days are BRAIN's `SubmissionDays` column (cumulative since 7 Nov); days in a Baseline
  period are the count at the end minus the count before the period. Reports without it (the one covering 7–8
  Nov) fall back to an estimate from comparing consecutive reports.
- `OperatorsPerAlpha` and `SubmissionDays` are optional, because older reports lack one or the
  other. A rule whose column is missing shows "—" and isn't judged. Set `tracked: false` on a rule
  in `lib/milestones.ts` to list it in the criteria without checking it.

## Changing the rules

Everything about the milestones (names, dates, rewards, thresholds, number of winners) is in
`lib/milestones.ts`. `lib/standings.ts` applies those rules to the reports and sorts everyone into
coloured groups; pages follow automatically.

| Board | Groups, in order |
| --- | --- |
| Baseline to Stay | per week (from 22 Nov, every 7 days; `BASELINE_START` and `PERIOD_DAYS` in `lib/milestones.ts`): green completed this period · blue on track (keeping pace with one day of grace: by day N of an L-day period, (N − 1)/L of each target) · yellow at risk (behind pace, the days target still reachable, or keeping pace but missed the previous period) · red very behind or breaking a rule (no activity, days target out of reach, a limit broken, or behind pace after missing the previous period) |
| $120 Challenge | green eligible · blue on track · red not eligible right now (a limit broken or 20 days out of reach) · grey not started |
| Low-Corr Sprint | gold top 10 of everyone with 2+ alphas and ≤ 4 fields/alpha · ranked 11 and below · red can't win (more than 4 fields/alpha, not ranked) · grey not ranked yet · grey not started |

Every row has a "What's needed" line.

## Project layout

```
app/                  routes (server components)
components/           UI. Client components: MilestoneBoard, WindowCountdown, TodayMarker,
                      Countdown, RelativeTime, SiteHeader
lib/milestones.ts     milestone config: windows, rewards, rules
lib/standings.ts      applies the rules to the daily reports
lib/reports.ts        parses data/reports into typed snapshots
lib/data.ts           opportunities, activities
lib/format.ts         date/number formatting, pinned to IST
data/reports/         one JSON per daily report + generated index.ts
scripts/import-report.mjs
app/globals.css       design tokens (colors, fonts)
```

## Sample content

Activities in `lib/data.ts` are still placeholder content. Replace them before launch.
