export type AgentId =
  | "orchestrator" | "investigation" | "analytics" | "forecasting"
  | "profiling" | "network" | "report" | "search";

export type Agent = {
  id: AgentId; name: string; role: string; icon: string; color: string;
  capabilities: string[];
};

export const AGENTS: Agent[] = [
  { id: "orchestrator", name: "Orchestrator", role: "Routes queries and composes multi-agent responses.",
    icon: "Workflow", color: "sev-med", capabilities: ["task routing", "response synthesis"] },
  { id: "investigation", name: "Investigation Assistant", role: "Case-file Q&A, evidence linkage, next-step guidance.",
    icon: "Search", color: "primary", capabilities: ["case Q&A", "evidence search", "next-step planning"] },
  { id: "analytics", name: "Crime Analytics", role: "Trend, category and district-level analysis.",
    icon: "BarChart3", color: "chart-2", capabilities: ["trend analysis", "district comparison"] },
  { id: "forecasting", name: "Crime Forecasting", role: "Short-horizon predictive crime models.",
    icon: "TrendingUp", color: "chart-3", capabilities: ["7-day forecast", "hotspot prediction"] },
  { id: "profiling", name: "Offender Profiling", role: "Suspect linkage, MO analysis, repeat-offender detection.",
    icon: "UserSearch", color: "sev-high", capabilities: ["MO matching", "repeat detection"] },
  { id: "network", name: "Criminal Network", role: "Relationship graphs, community detection, money trails.",
    icon: "Network", color: "chart-5", capabilities: ["graph analysis", "money trails"] },
  { id: "report", name: "Report Generator", role: "Composes shift, weekly and case briefings.",
    icon: "FileText", color: "chart-1", capabilities: ["briefings", "citations", "exports"] },
  { id: "search", name: "Hybrid Search", role: "Combines semantic + keyword search across FIRs and evidence.",
    icon: "Sparkles", color: "chart-4", capabilities: ["semantic search", "keyword filter"] },
];

export const AGENT_MAP: Record<AgentId, Agent> = Object.fromEntries(AGENTS.map((a) => [a.id, a])) as Record<AgentId, Agent>;

export type ReasoningStep = {
  agent: AgentId; action: string; detail: string; ms: number; status: "done" | "running" | "queued";
};

export type Citation = { id: string; kind: "FIR" | "Case" | "Person" | "Vehicle" | "Alert"; label: string; route: string };

export type SearchHit = { id: string; kind: "semantic" | "keyword" | "hybrid"; label: string; score: number; snippet: string; route: string };

export type AssistantResponse = {
  answer: string;
  reasoning: ReasoningStep[];
  citations: Citation[];
  hits: SearchHit[];
  confidence: number;
  agents: AgentId[];
};

const PRESETS: Array<{ match: RegExp; build: () => AssistantResponse }> = [
  {
    match: /peenya|chop.?shop|vehicle|mv theft|stolen car/i,
    build: () => ({
      confidence: 0.88,
      agents: ["orchestrator", "investigation", "network", "profiling"],
      answer:
        "The Peenya Chop-Shop ring shows a clear MV-theft pattern across Bengaluru Urban and Kalaburagi. " +
        "Three suspects (PER-1023, PER-1041, PER-1057) recur across 7 FIRs, sharing 4 phone contacts and one bank beneficiary. " +
        "Recommended next steps: (1) issue lookout notice for PER-1023, (2) request CDR dump for the 4 shared numbers, " +
        "(3) coordinate with Kalaburagi SP for a joint intel meet within 72 hours.",
      reasoning: [
        { agent: "orchestrator", action: "Route query", detail: "Classified intent as investigation lookup with network overlay.", ms: 120, status: "done" },
        { agent: "search", action: "Hybrid search", detail: "42 candidate FIRs and 3 flagged persons matched.", ms: 380, status: "done" },
        { agent: "profiling", action: "MO cluster", detail: "3 offenders share MO (03:00–05:00, apartment basements, RFID cloning).", ms: 540, status: "done" },
        { agent: "network", action: "Graph traversal", detail: "Community detection isolates a 12-node subgraph around ORG-02.", ms: 680, status: "done" },
        { agent: "investigation", action: "Compose plan", detail: "3-step operational plan generated with confidence 0.88.", ms: 210, status: "done" },
      ],
      citations: [
        { id: "CASE-2400", kind: "Case", label: "CASE-2400 · Peenya Chop-Shop Vehicle Ring", route: "/cases/CASE-2400" },
        { id: "PER-1023", kind: "Person", label: "PER-1023 · alias 'Chotu'", route: "/network" },
        { id: "FIR-2025-1042", kind: "FIR", label: "FIR/2025/1042 · MV Theft, Peenya", route: "/cases" },
        { id: "AL-103", kind: "Alert", label: "AL-103 · Interstate MV-theft ring resurfacing", route: "/" },
      ],
      hits: [
        { id: "H1", kind: "hybrid", label: "CASE-2400 · Peenya Chop-Shop", score: 0.94, snippet: "3 suspects, 7 FIRs, MO cloning RFID tags…", route: "/cases/CASE-2400" },
        { id: "H2", kind: "semantic", label: "PER-1041 · Repeat MV-theft accused", score: 0.88, snippet: "Prior arrests: 5. Last seen: Kalaburagi.", route: "/network" },
        { id: "H3", kind: "keyword", label: "FIR/2025/1042 · Maruti Swift missing", score: 0.79, snippet: "Apartment basement, 04:12 timestamp.", route: "/cases" },
      ],
    }),
  },
  {
    match: /cyber|otp|fraud|scam|upi/i,
    build: () => ({
      confidence: 0.91,
      agents: ["orchestrator", "analytics", "forecasting", "search"],
      answer:
        "Cybercrime FIRs are up 42% week-over-week in Bengaluru Urban, driven by an OTP-fraud cluster across HSR, Marathahalli and Whitefield. " +
        "Model projects a further 31% ± 6% rise over the next 14 days. Recommended actions: (1) push a Cybercrime PS alert, " +
        "(2) issue a public advisory on fake customer-care scripts, (3) flag 3 UPI handles for suspension via NPCI.",
      reasoning: [
        { agent: "orchestrator", action: "Classify", detail: "Analytics + forecasting composite.", ms: 100, status: "done" },
        { agent: "analytics", action: "Trend analysis", detail: "Rolling 28-day slope +42% for cybercrime in BLR-U.", ms: 320, status: "done" },
        { agent: "forecasting", action: "Project 14-day", detail: "Prophet-style model, MAPE 8.4%.", ms: 460, status: "done" },
        { agent: "search", action: "Cluster evidence", detail: "27 FIRs cite fake customer-care scripts.", ms: 240, status: "done" },
      ],
      citations: [
        { id: "AL-101", kind: "Alert", label: "AL-101 · 42% WoW rise in OTP fraud", route: "/" },
        { id: "FIR-2025-1177", kind: "FIR", label: "FIR/2025/1177 · Cybercrime, HSR", route: "/cases" },
      ],
      hits: [
        { id: "H1", kind: "hybrid", label: "OTP-fraud cluster · BLR-U", score: 0.93, snippet: "27 FIRs, 3 recurring UPI handles.", route: "/analytics" },
        { id: "H2", kind: "semantic", label: "Fake customer-care scripts", score: 0.86, snippet: "WhatsApp voice call, screen-share request…", route: "/cases" },
        { id: "H3", kind: "keyword", label: "UPI handle abc@ybl flagged", score: 0.74, snippet: "Recurred across 6 complaints.", route: "/network" },
      ],
    }),
  },
];

const DEFAULT_RESPONSE: AssistantResponse = {
  confidence: 0.72,
  agents: ["orchestrator", "investigation", "search"],
  answer:
    "Here is a synthesized view based on current case data. I couldn't find a specialised playbook for that exact query, " +
    "so I pulled the most relevant FIRs, persons of interest and alerts. Ask a more specific question (e.g. mention a district, " +
    "case ID, MO or offender) for a tighter answer.",
  reasoning: [
    { agent: "orchestrator", action: "Route query", detail: "No specialised playbook matched.", ms: 90, status: "done" },
    { agent: "search", action: "Hybrid search", detail: "Retrieved top 5 relevant records.", ms: 320, status: "done" },
    { agent: "investigation", action: "Compose", detail: "Generic case-summary composition.", ms: 180, status: "done" },
  ],
  citations: [
    { id: "CASE-2401", kind: "Case", label: "CASE-2401 · Bengaluru Gold-Loan Cyber Fraud", route: "/cases/CASE-2401" },
    { id: "AL-102", kind: "Alert", label: "AL-102 · Repeat offender PER-1023", route: "/" },
  ],
  hits: [
    { id: "H1", kind: "hybrid", label: "Recent case updates", score: 0.75, snippet: "12 cases updated in last 24 hours.", route: "/cases" },
    { id: "H2", kind: "semantic", label: "Related MO patterns", score: 0.68, snippet: "Similar patterns in 4 open investigations.", route: "/network" },
  ],
};

export function orchestrate(query: string): AssistantResponse {
  const preset = PRESETS.find((p) => p.match.test(query));
  return preset ? preset.build() : DEFAULT_RESPONSE;
}

export const SUGGESTED_PROMPTS = [
  "Summarize the Peenya chop-shop case",
  "Which districts have rising cybercrime this week?",
  "Who is the top repeat offender in Bengaluru Urban?",
  "Draft a shift briefing for Whitefield night patrol",
  "Show me suspicious money trails > ₹10L",
];