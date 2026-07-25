import { mulberry32, pick, rangeInt } from "@/lib/seed";
import { FIRS } from "./firs";
import { OFFENDERS, VICTIMS, VEHICLES, ACCOUNTS, PHONES } from "./entities";

export type CaseStatus = "Open" | "Active" | "Pending Review" | "Closed";
export type Priority = "Low" | "Medium" | "High" | "Critical";

export type TimelineEvent = {
  id: string;
  type:
    | "Complaint" | "FIR Registration" | "Evidence Collection" | "Witness Statement"
    | "CCTV Analysis" | "Phone Analysis" | "Bank Transaction" | "Arrest"
    | "Charge Sheet" | "Court Proceedings";
  at: string; officer: string; status: "done" | "in-progress" | "pending" | "blocked";
  title: string; detail: string;
};

export type Evidence = {
  id: string; kind: "Document" | "Photo" | "CCTV" | "Digital" | "Physical";
  title: string; collectedAt: string; officer: string; notes: string;
};

export type Investigation = {
  id: string; number: string; title: string;
  status: CaseStatus; priority: Priority;
  district: string; officer: string; assignedAt: string; updatedAt: string;
  summary: string;
  firIds: string[]; offenderIds: string[]; victimIds: string[];
  vehicleIds: string[]; accountIds: string[]; phoneIds: string[];
  timeline: TimelineEvent[]; evidence: Evidence[];
};

const rand = mulberry32(19470815);

const TITLES = [
  "Peenya Chop-Shop Vehicle Ring", "Bengaluru Gold-Loan Cyber Fraud", "Whitefield Serial Burglaries",
  "Mysuru Palace-Road Chain Snatching", "Kalaburagi Interstate MV Theft", "HSR Layout Investment Scam",
  "Marathahalli Deepfake Extortion Ring", "Belagavi Highway Robbery Network", "Yeshwanthpur Narcotics Corridor",
  "MG Road Restaurant Assault Case", "Electronic City OTP Fraud Cluster", "Basavanagudi Missing Woman",
  "Rajajinagar Chit-Fund Racket", "Koramangala CCTV Blackmail Ring", "Hubballi Cargo-Truck Hijack Series",
  "Bidar Contract-Killing Suspect Web", "Mysuru Cybercrime Cell Investigation", "Vidhana Soudha Perimeter Threat",
  "Peenya Warehouse Fire Enquiry", "Malleshwaram Neighbour Assault Case", "Ramanagara Ganja Transit Bust",
  "Kengeri Sim-Swap Fraud Chain", "Sadashivanagar House Break Series", "Indiranagar Pub Brawl FIRs",
  "Yeshwanthpur ATM Card Skimming", "Whitefield Corporate Espionage", "Jayanagar Elder Fraud",
  "Belagavi Ganja Consignment", "K.R. Puram Bike Theft Ring", "Chikkaballapur POCSO Enquiry",
  "Devanahalli Airport Baggage Theft", "Cantonment Passport Racket", "Ballari Illegal Mining Nexus",
  "Tumakuru Highway Chain Snatch", "Mangaluru Port Contraband Case", "Udupi Temple Theft Series",
  "Shivamogga Political Vandalism", "Davanagere Cotton-Market Fraud", "Kolar Gold-Mine Trespass",
  "Chitradurga Cattle-Truck Theft",
];

const OFFICERS = [
  "Insp. Ravi Kumar", "SI Anitha Rao", "Insp. Manjunath H.", "SI Kavya Shetty",
  "Insp. Prakash B.", "SI Rekha M.", "Insp. Girish N.", "SI Farhan Ahmed",
];

function buildTimeline(baseIso: string): TimelineEvent[] {
  const base = new Date(baseIso).getTime();
  const types: TimelineEvent["type"][] = [
    "Complaint", "FIR Registration", "Evidence Collection", "Witness Statement",
    "CCTV Analysis", "Phone Analysis", "Bank Transaction", "Arrest",
    "Charge Sheet", "Court Proceedings",
  ];
  const details: Record<TimelineEvent["type"], string> = {
    "Complaint": "Complainant submitted written statement at station reception.",
    "FIR Registration": "FIR recorded under applicable sections; copy handed to complainant.",
    "Evidence Collection": "SOC team recovered fingerprints, mobile fragments and CCTV DVR.",
    "Witness Statement": "Statements of 3 eyewitnesses recorded u/s 161 CrPC.",
    "CCTV Analysis": "Reviewed 42 hours of feed from 6 vantage points; suspect frames extracted.",
    "Phone Analysis": "IPDR and CDR pulled for 4 numbers; cell-tower dump under review.",
    "Bank Transaction": "Suspicious ₹4.2L transferred to two accounts; freeze request initiated.",
    "Arrest": "Two accused apprehended near Peenya; produced before magistrate.",
    "Charge Sheet": "Charge sheet filed with 27 exhibits; witnesses cited.",
    "Court Proceedings": "Bail application heard on next posting; forensic reports awaited.",
  };
  return types.map((t, i) => {
    const status: TimelineEvent["status"] = i < 6 ? "done" : i === 6 ? "in-progress" : i === 9 ? "blocked" : "pending";
    return {
      id: `EV-${i}`, type: t, at: new Date(base + i * 86400000 * 3).toISOString(),
      officer: OFFICERS[i % OFFICERS.length], status, title: t, detail: details[t],
    };
  });
}

function buildEvidence(): Evidence[] {
  return [
    { id: "EVD-1", kind: "CCTV", title: "MG Road Junction CCTV — 22:00–01:00", collectedAt: new Date(Date.now() - 6 * 86400000).toISOString(), officer: "SI Anitha Rao", notes: "3 clear frames of two-wheeler." },
    { id: "EVD-2", kind: "Document", title: "Complainant's bank statement (Aug–Oct)", collectedAt: new Date(Date.now() - 8 * 86400000).toISOString(), officer: "Insp. Ravi Kumar", notes: "Four suspicious debits ₹95K each." },
    { id: "EVD-3", kind: "Digital", title: "Suspect Phone Extraction (Cellebrite)", collectedAt: new Date(Date.now() - 4 * 86400000).toISOString(), officer: "Insp. Girish N.", notes: "WhatsApp chats between 3 accused recovered." },
    { id: "EVD-4", kind: "Physical", title: "Recovered jewellery — 62g", collectedAt: new Date(Date.now() - 2 * 86400000).toISOString(), officer: "SI Kavya Shetty", notes: "Sealed in exhibit bag EX-A/12." },
    { id: "EVD-5", kind: "Photo", title: "Crime-scene photographs (24)", collectedAt: new Date(Date.now() - 9 * 86400000).toISOString(), officer: "SI Farhan Ahmed", notes: "Uploaded to CCTNS." },
  ];
}

export const CASES: Investigation[] = TITLES.map((title, i) => {
  const daysAgo = rangeInt(rand, 3, 180);
  const at = new Date(Date.now() - daysAgo * 86400000);
  const fir = FIRS[(i * 7) % FIRS.length];
  const status: CaseStatus = pick(rand, ["Open", "Active", "Active", "Active", "Pending Review", "Closed"]);
  const priority: Priority = pick(rand, ["Low", "Medium", "Medium", "High", "High", "Critical"]);
  return {
    id: `CASE-${String(2400 + i).padStart(4, "0")}`,
    number: `INV/${at.getFullYear()}/${String(400 + i).padStart(4, "0")}`,
    title, status, priority,
    district: fir.districtId, officer: OFFICERS[i % OFFICERS.length],
    assignedAt: at.toISOString(),
    updatedAt: new Date(at.getTime() + rangeInt(rand, 1, 30) * 86400000).toISOString(),
    summary: `${title} — a multi-FIR investigation currently at ${status.toLowerCase()} stage with ${rangeInt(rand, 2, 6)} accused persons of interest and ${rangeInt(rand, 3, 12)} exhibits catalogued.`,
    firIds: [fir.id, FIRS[(i * 13 + 5) % FIRS.length].id, FIRS[(i * 29 + 11) % FIRS.length].id],
    offenderIds: [OFFENDERS[i % 60].id, OFFENDERS[(i + 7) % 60].id, OFFENDERS[(i + 17) % 60].id],
    victimIds: [VICTIMS[i % 90].id, VICTIMS[(i + 13) % 90].id],
    vehicleIds: [VEHICLES[i % 45].id],
    accountIds: [ACCOUNTS[i % 40].id, ACCOUNTS[(i + 5) % 40].id],
    phoneIds: [PHONES[i % 55].id, PHONES[(i + 3) % 55].id],
    timeline: buildTimeline(at.toISOString()), evidence: buildEvidence(),
  };
});

export const CASE_MAP: Record<string, Investigation> = Object.fromEntries(CASES.map((c) => [c.id, c]));