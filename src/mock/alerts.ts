import { DISTRICTS } from "./districts";

export type Severity = "Low" | "Medium" | "High" | "Critical";

export type EarlyAlert = {
  id: string;
  kind:
    | "Increasing cybercrime" | "Repeat offender detected" | "Organized gang activity"
    | "Emerging hotspot" | "Financial fraud cluster";
  title: string; description: string;
  severity: Severity; confidence: number;
  districtId: string; districtName: string;
  detectedAt: string; recommendedAction: string;
};

const now = Date.now();
const ago = (m: number) => new Date(now - m * 60000).toISOString();

export const EARLY_ALERTS: EarlyAlert[] = [
  { id: "AL-101", kind: "Increasing cybercrime", title: "42% week-over-week rise in OTP fraud",
    description: "Cluster of 27 FIRs across HSR, Marathahalli and Whitefield involving fake customer-care scripts.",
    severity: "High", confidence: 0.87, districtId: "BLR-U", districtName: "Bengaluru Urban",
    detectedAt: ago(14), recommendedAction: "Alert Cybercrime PS · Public advisory · Flag 3 UPI handles" },
  { id: "AL-102", kind: "Repeat offender detected", title: "Suspect linked to 5 open burglaries",
    description: "PER-1023 (alias 'Chotu') matches MO across 5 FIRs in Whitefield in last 21 days.",
    severity: "Critical", confidence: 0.92, districtId: "BLR-U", districtName: "Bengaluru Urban",
    detectedAt: ago(48), recommendedAction: "Issue lookout notice · Coordinate with Whitefield PS" },
  { id: "AL-103", kind: "Organized gang activity", title: "Kalaburagi interstate MV-theft ring resurfacing",
    description: "3 stolen vehicles from Bengaluru traced to Kalaburagi chop-shops in last 10 days.",
    severity: "High", confidence: 0.79, districtId: "KLB", districtName: "Kalaburagi",
    detectedAt: ago(180), recommendedAction: "Zonal intel meet · Deploy 2 covert teams · Update ORG-03" },
  { id: "AL-104", kind: "Emerging hotspot", title: "New chain-snatching hotspot near Palace Road",
    description: "6 incidents within 800m radius in past 9 days; peak 19:00–21:30.",
    severity: "Medium", confidence: 0.74, districtId: "MYS", districtName: "Mysuru",
    detectedAt: ago(320), recommendedAction: "Increase evening patrol · Add mobile CCTV van" },
  { id: "AL-105", kind: "Financial fraud cluster", title: "Layered transfers across 8 accounts",
    description: "Fraud proceeds moving through 3 banks; ₹42L layered within 72 hours across 8 accounts.",
    severity: "High", confidence: 0.83, districtId: "BLR-U", districtName: "Bengaluru Urban",
    detectedAt: ago(90), recommendedAction: "Freeze request to 3 banks · Loop in ED" },
];

export type SmartNotification = {
  id: string; title: string; body: string;
  severity: Severity;
  kind: EarlyAlert["kind"] | "Investigation deadline approaching" | "Crime trend increasing";
  at: string; unread: boolean; deepLink: string;
};

export const NOTIFICATIONS: SmartNotification[] = [
  { id: "N-1", severity: "Critical", kind: "Repeat offender detected", title: "Suspect PER-1023 flagged",
    body: "Match confidence 92% across 5 open burglaries.", at: ago(4), unread: true, deepLink: "/network" },
  { id: "N-2", severity: "High", kind: "Emerging hotspot", title: "New hotspot: Palace Road, Mysuru",
    body: "6 chain snatches in 9 days · 19:00–21:30.", at: ago(38), unread: true, deepLink: "/map" },
  { id: "N-3", severity: "High", kind: "Crime trend increasing", title: "Cybercrime up 42% WoW",
    body: "Bengaluru Urban — OTP fraud cluster forming.", at: ago(120), unread: true, deepLink: "/analytics" },
  { id: "N-4", severity: "Medium", kind: "Financial fraud cluster", title: "₹42L layered across 8 accounts",
    body: "Multi-bank movement in past 72 hours.", at: ago(200), unread: false, deepLink: "/network" },
  { id: "N-5", severity: "Medium", kind: "Investigation deadline approaching", title: "CASE-2411 charge-sheet due",
    body: "Deadline in 3 days · 4 exhibits pending.", at: ago(360), unread: false, deepLink: "/cases" },
];

export function districtRiskSeries() {
  return DISTRICTS.slice(0, 8).map((d) => ({ district: d.name.split(" ")[0], value: d.riskIndex }));
}