import { mulberry32, pick, rangeInt } from "@/lib/seed";
import { DISTRICTS } from "./districts";
import { STATIONS } from "./stations";

export type CrimeCategory =
  | "Burglary" | "Theft" | "Cybercrime" | "Assault" | "Narcotics"
  | "MV Theft" | "Fraud" | "POCSO" | "Missing Persons" | "Homicide";

export type Priority = "Low" | "Medium" | "High" | "Critical";
export type CaseStatus = "Registered" | "Under Investigation" | "Charge Sheet Filed" | "Solved" | "Closed";

export const CATEGORIES: CrimeCategory[] = [
  "Burglary", "Theft", "Cybercrime", "Assault", "Narcotics",
  "MV Theft", "Fraud", "POCSO", "Missing Persons", "Homicide",
];

export const IPC_SECTIONS: Record<CrimeCategory, string[]> = {
  Burglary: ["IPC 457", "IPC 380", "BNS 331(4)"],
  Theft: ["IPC 379", "IPC 411", "BNS 303"],
  Cybercrime: ["IT Act 66C", "IT Act 66D", "IPC 420", "BNS 318(4)"],
  Assault: ["IPC 323", "IPC 324", "IPC 326", "BNS 115"],
  Narcotics: ["NDPS 20", "NDPS 22", "NDPS 27A"],
  "MV Theft": ["IPC 379", "MV Act 39"],
  Fraud: ["IPC 420", "IPC 406", "BNS 318"],
  POCSO: ["POCSO 4", "POCSO 7", "IPC 376"],
  "Missing Persons": ["BNS 137", "Woman Missing Report"],
  Homicide: ["IPC 302", "IPC 304", "BNS 103"],
};

export type FIR = {
  id: string; number: string; category: CrimeCategory; sections: string[];
  districtId: string; stationId: string;
  lat: number; lng: number;
  registeredAt: string;
  status: CaseStatus; priority: Priority;
  summary: string; officer: string; complainant: string;
};

const OFFICERS = [
  "Insp. Ravi Kumar", "SI Anitha Rao", "Insp. Manjunath H.", "SI Kavya Shetty",
  "Insp. Prakash B.", "SI Rekha M.", "Insp. Girish N.", "SI Farhan Ahmed",
  "Insp. Nagaraj S.", "SI Divya Bhat", "Insp. Suresh P.", "SI Meena Kumari",
];
const CF = ["Rajesh", "Suma", "Vikram", "Priya", "Arun", "Lakshmi", "Ganesh", "Deepa", "Ramesh", "Shwetha"];
const CL = ["Rao", "Shetty", "Gowda", "Iyer", "Patil", "Reddy", "Nayak", "Bhat", "Naik", "Hegde"];

function summaryFor(rand: () => number, cat: CrimeCategory, station: string): string {
  const s = station.replace(/ PS.*/, "");
  switch (cat) {
    case "Burglary": return `House break-in reported near ${s}; jewellery and cash stolen from bedroom locker.`;
    case "Theft": return `Two-wheeler stolen from parking lot near ${s} bus stand between 22:00 and 06:00.`;
    case "Cybercrime": return `Complainant defrauded of ₹${rangeInt(rand, 20, 480) * 1000} via fake customer-care WhatsApp call.`;
    case "Assault": return `Group altercation outside ${s} restaurant; two injured, admitted to KIMS.`;
    case "Narcotics": return `${rangeInt(rand, 45, 320)}g contraband recovered from a hostel raid in ${s}.`;
    case "MV Theft": return `Maruti Swift reported missing from apartment basement near ${s}.`;
    case "Fraud": return `Investment fraud — complainant lured via Telegram trading group; loss ₹${rangeInt(rand, 2, 18)}L.`;
    case "POCSO": return `Complaint under POCSO §7 registered by ${s} Women Help Desk.`;
    case "Missing Persons": return `Adult reported missing since 3 days; last seen boarding Volvo from ${s}.`;
    case "Homicide": return `Body recovered from vacant plot near ${s}; Section 174 CrPC proceedings initiated.`;
  }
}

const rand = mulberry32(20250725);

export const FIRS: FIR[] = Array.from({ length: 420 }, (_, i) => {
  const st = pick(rand, STATIONS);
  const d = DISTRICTS.find((x) => x.id === st.districtId)!;
  const cat = pick(rand, CATEGORIES);
  const daysAgo = rangeInt(rand, 0, 720);
  const date = new Date(Date.now() - daysAgo * 86400000);
  const year = date.getFullYear();
  const num = String(i + 1001).padStart(4, "0");
  const status: CaseStatus = pick(rand, [
    "Registered", "Under Investigation", "Under Investigation", "Under Investigation",
    "Charge Sheet Filed", "Solved", "Solved", "Closed",
  ]);
  const priority: Priority = pick(rand, ["Low", "Medium", "Medium", "Medium", "High", "High", "Critical"]);
  const jitter = () => (rand() - 0.5) * 0.5;
  return {
    id: `FIR-${year}-${num}`,
    number: `FIR/${year}/${num}`,
    category: cat, sections: IPC_SECTIONS[cat],
    districtId: d.id, stationId: st.id,
    lat: d.lat + jitter(), lng: d.lng + jitter(),
    registeredAt: date.toISOString(),
    status, priority,
    summary: summaryFor(rand, cat, st.name),
    officer: pick(rand, OFFICERS),
    complainant: `${pick(rand, CF)} ${pick(rand, CL)}`,
  };
});

export const FIR_MAP: Record<string, FIR> = Object.fromEntries(FIRS.map((f) => [f.id, f]));