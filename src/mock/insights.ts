export type Impact = "Operational" | "Strategic" | "Tactical";

export type Insight = {
  id: string; title: string; observation: string; reason: string;
  confidence: number; impact: Impact; action: { label: string; route: string };
  agent: string;
};

export const INSIGHTS: Insight[] = [
  { id: "I-1", agent: "Crime Forecasting",
    title: "Predicted cybercrime spike in Bengaluru Urban next 14 days",
    observation: "Model projects 31% ± 6% rise in cybercrime FIRs.",
    reason: "Rising OTP-fraud queries in past week, salary-day proximity, seasonal pattern from 2024.",
    confidence: 0.86, impact: "Strategic",
    action: { label: "Open forecast", route: "/analytics" } },
  { id: "I-2", agent: "Offender Profiling",
    title: "3 repeat offenders form connected sub-network",
    observation: "PER-1023, PER-1041, PER-1057 share 4 phone contacts and one beneficiary.",
    reason: "Graph community-detection score 0.71; call frequency doubled in 10 days.",
    confidence: 0.91, impact: "Tactical",
    action: { label: "View subgraph", route: "/network" } },
  { id: "I-3", agent: "Criminal Network Analysis",
    title: "Money-trail concentration around ORG-04",
    observation: "62% of flagged transfers this month terminate at Mysuru Cyber Cell cluster.",
    reason: "Beneficiary graph shows 3-hop distance for 18 of 29 flagged accounts.",
    confidence: 0.78, impact: "Operational",
    action: { label: "Highlight money trail", route: "/network" } },
  { id: "I-4", agent: "Crime Analytics",
    title: "MV-theft shifting from apartments to gated communities",
    observation: "72% of last-month MV thefts occurred in gated setups vs 38% earlier.",
    reason: "MO involves duplicate RFID tags and 03:00–05:00 window.",
    confidence: 0.74, impact: "Operational",
    action: { label: "District comparison", route: "/analytics" } },
];