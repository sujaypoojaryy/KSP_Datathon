import { mulberry32 } from "@/lib/seed";

const rand = mulberry32(4200);

export const MONTHLY_TREND = Array.from({ length: 12 }, (_, i) => {
  const m = new Date();
  m.setMonth(m.getMonth() - (11 - i));
  return {
    month: m.toLocaleDateString("en-IN", { month: "short" }),
    Cybercrime: 40 + Math.round(rand() * 50) + i * 2,
    Theft: 60 + Math.round(rand() * 30),
    Burglary: 30 + Math.round(rand() * 20),
    Fraud: 20 + Math.round(rand() * 25) + i,
    Assault: 25 + Math.round(rand() * 15),
  };
});

export const LIVE_INCIDENT_STREAM = [
  { at: "just now", district: "Bengaluru Urban", type: "Theft" },
  { at: "2 min", district: "Mysuru", type: "Assault" },
  { at: "6 min", district: "Kalaburagi", type: "MV Theft" },
  { at: "9 min", district: "Belagavi", type: "Cybercrime" },
  { at: "14 min", district: "Bengaluru Urban", type: "Cybercrime" },
  { at: "22 min", district: "Dakshina Kannada", type: "Fraud" },
  { at: "31 min", district: "Bengaluru Urban", type: "Burglary" },
];

export const HOTSPOT_RANK = [
  { rank: 1, name: "MG Road, Bengaluru", trend: "up", change: "+12%" },
  { rank: 2, name: "Whitefield, Bengaluru", trend: "up", change: "+8%" },
  { rank: 3, name: "Palace Road, Mysuru", trend: "up", change: "+22%" },
  { rank: 4, name: "Superstar Layout, Kalaburagi", trend: "down", change: "-4%" },
  { rank: 5, name: "Court Circle, Belagavi", trend: "flat", change: "±0%" },
];

export const PREDICTION_ACCURACY = { current: 87, series: [70, 74, 77, 80, 82, 83, 84, 86, 85, 87, 88, 87] };

export const OFFICER_WORKLOAD = [
  { name: "Insp. Ravi Kumar", cases: 12 },
  { name: "SI Anitha Rao", cases: 9 },
  { name: "Insp. Manjunath H.", cases: 14 },
  { name: "SI Kavya Shetty", cases: 7 },
  { name: "Insp. Prakash B.", cases: 10 },
];