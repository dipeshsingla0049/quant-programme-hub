/**
 * Contests announced in the programme that the site shows but doesn't track:
 * the BRAIN partnership report has no column for them, so there is no
 * leaderboard, only the details. Dates are calendar days in IST, inclusive.
 */
export interface Contest {
  /** Also the page route: /<id>. */
  id: string;
  name: string;
  badge: string;
  start: string;
  end: string;
  /** Big reward line on the card. */
  reward: string;
  rewardDetail: string;
  goal: string;
  note: string;
  prizes: { place: string; amount: string }[];
  criteria: { target: string; label: string; detail: string }[];
  /** Shown instead of the start–end range, e.g. when only the end date is announced. */
  dateLabel?: string;
  /** Link text at the foot of the landing-page card. Default: "See the leaderboard". */
  cta?: string;
  tips?: string[];
}

export const ASI_POWERPOOL: Contest = {
  id: "asi-powerpool-challenge",
  name: "ASI Region Thematic PowerPool Challenge",
  badge: "New contest",
  start: "2026-11-28",
  end: "2026-12-20",
  reward: "$1,000",
  rewardDetail: "prize pool · $200 for 1st, prizes down to 20th place",
  goal: "Submit the most ASI Region Thematic PowerPool alphas. This is your next milestone and your path to the QRAP course next semester: top performers will be picked from here.",
  note: "Only submissions from 28 Nov onwards count.",
  prizes: [
    { place: "1st", amount: "$200" },
    { place: "2nd", amount: "$150" },
    { place: "3rd", amount: "$100" },
    { place: "4th–10th", amount: "$50 each" },
    { place: "11th–20th", amount: "$25 each" },
  ],
  criteria: [
    {
      target: "< 0.75",
      label: "average production correlation",
      detail: "Across all the alphas you submit. Build unique ideas, don't just tweak the same alpha.",
    },
    {
      target: "≥ 10,000",
      label: "simulations during the contest",
      detail: "Any region counts, from 28 Nov to 20 Dec.",
    },
    {
      target: "≥ 3",
      label: "USA alphas tagged for AQP",
      detail:
        "At least 3 alphas in the USA region, each with production correlation below 0.6, tagged for the Alpha Quality Project (AQP) with proper descriptions in the December AQP format. This is the bare minimum for QRAP course eligibility.",
    },
  ],
};

export const CHINA_ALPHA: Contest = {
  id: "china-alpha-challenge",
  name: "NST China Alpha Challenge",
  badge: "New contest",
  // Live from the announcement (12 Dec); only the end date was announced.
  start: "2026-12-12",
  end: "2027-01-04",
  dateLabel: "Ends 4 Jan",
  reward: "$150",
  rewardDetail: "for the top 3 · $75, $50 and $25",
  goal: "WorldQuant's China region competition is live, and NST is running its own challenge alongside it. Your alphas count for both, so you can win prizes in the main WorldQuant competition and in ours.",
  note: "Open to all NST students who are approved BRAIN consultants, a great chance for those who just got approved.",
  cta: "See the rules and tips",
  prizes: [
    { place: "1st", amount: "$75" },
    { place: "2nd", amount: "$50" },
    { place: "3rd", amount: "$25" },
  ],
  criteria: [
    { target: "China", label: "region", detail: "Only alphas in the China region count." },
    { target: "≥ 10", label: "alphas, any type", detail: "Submit at least 10 China alphas." },
    { target: "≤ 10", label: "average operators per alpha", detail: "Averaged over the alphas you submit." },
    { target: "≤ 4", label: "average data fields per alpha", detail: "Averaged over the alphas you submit." },
  ],
  tips: [
    "Diversify across datasets. Don't build all your alphas on the same data.",
    "Keep your overall combo turnover low. After-cost IR penalises high turnover.",
    "Avoid alphas with big drawdowns. IR penalises risk, not just low returns.",
    "Don't overfit. Every alpha should have a logical idea behind it. Random tweaks that boost in-sample numbers usually fail out of sample.",
    "Turn on Max Trade when you submit.",
    "Quality over quantity. 10 well-thought-out alphas beat 30 random ones.",
  ],
};
