import type { Metadata } from "next";
import { OpportunityView } from "@/components/OpportunityView";

export const metadata: Metadata = { title: "Sponsored Office Visit (Mumbai)" };

export default function MumbaiOfficeVisitPage() {
  return <OpportunityView id="mumbai-office-visit" />;
}
