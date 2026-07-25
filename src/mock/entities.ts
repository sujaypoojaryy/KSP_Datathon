import { mulberry32, pick, rangeInt } from "@/lib/seed";
import { DISTRICTS } from "./districts";

const rand = mulberry32(31071947);

const FIRST = ["Arjun", "Ravi", "Suresh", "Girish", "Kumar", "Farhan", "Imran", "Vikas", "Naveen", "Praveen", "Sanjay", "Ganesh", "Kiran", "Ashok", "Manoj"];
const LAST = ["Gowda", "Shetty", "Nayak", "Kumar", "Rao", "Reddy", "Patil", "Khan", "Naik", "Hegde", "Kamath", "Iyer", "Prasad", "Murthy"];
const FEM = ["Priya", "Suma", "Kavya", "Divya", "Meena", "Lakshmi", "Rekha", "Anitha", "Sushma", "Deepa", "Shwetha", "Bhavya"];

export type Risk = "Low" | "Medium" | "High" | "Critical";

export type Offender = {
  id: string; name: string; age: number; alias: string; district: string;
  priors: number; risk: Risk; linkedFirs: string[];
};

export const OFFENDERS: Offender[] = Array.from({ length: 60 }, (_, i) => {
  const priors = rangeInt(rand, 0, 9);
  return {
    id: `PER-${String(1000 + i)}`,
    name: `${pick(rand, FIRST)} ${pick(rand, LAST)}`,
    age: rangeInt(rand, 19, 58),
    alias: pick(rand, ["Chotu", "Bull", "Silent", "Anna", "Bhai", "Pandu", "Munna", "Raja"]),
    district: pick(rand, DISTRICTS).id,
    priors,
    risk: priors > 6 ? "Critical" : priors > 4 ? "High" : priors > 2 ? "Medium" : "Low",
    linkedFirs: [],
  };
});

export type Victim = { id: string; name: string; age: number; gender: "M" | "F" | "O"; district: string };
export const VICTIMS: Victim[] = Array.from({ length: 90 }, (_, i) => ({
  id: `VIC-${String(2000 + i)}`,
  name: rand() > 0.55 ? `${pick(rand, FEM)} ${pick(rand, LAST)}` : `${pick(rand, FIRST)} ${pick(rand, LAST)}`,
  age: rangeInt(rand, 12, 78),
  gender: pick(rand, ["M", "F", "F", "M", "O"] as const),
  district: pick(rand, DISTRICTS).id,
}));

export type Vehicle = { id: string; plate: string; make: string; model: string; color: string; ownerId: string };
const MAKES: Array<[string, string]> = [
  ["Maruti", "Swift"], ["Maruti", "WagonR"], ["Hyundai", "Creta"], ["Honda", "Activa"],
  ["Bajaj", "Pulsar"], ["Royal Enfield", "Classic 350"], ["Tata", "Nexon"], ["Toyota", "Innova"],
  ["Mahindra", "Bolero"], ["TVS", "Jupiter"],
];
export const VEHICLES: Vehicle[] = Array.from({ length: 45 }, (_, i) => {
  const [make, model] = pick(rand, MAKES);
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const plate = `KA-${String(rangeInt(rand, 1, 65)).padStart(2, "0")}-${letters[rangeInt(rand, 0, 23)]}${letters[rangeInt(rand, 0, 23)]}-${String(rangeInt(rand, 1, 9999)).padStart(4, "0")}`;
  return { id: `VEH-${String(3000 + i)}`, plate, make, model,
    color: pick(rand, ["White", "Silver", "Red", "Black", "Blue", "Grey"]),
    ownerId: pick(rand, OFFENDERS).id };
});

export type BankAccount = { id: string; number: string; bank: string; holder: string; suspicious: boolean };
export const ACCOUNTS: BankAccount[] = Array.from({ length: 40 }, (_, i) => ({
  id: `ACC-${String(4000 + i)}`,
  number: `${rangeInt(rand, 100000, 999999)}${rangeInt(rand, 100000, 999999)}`,
  bank: pick(rand, ["SBI", "Canara Bank", "HDFC", "ICICI", "Axis", "Karnataka Bank", "Kotak"]),
  holder: pick(rand, OFFENDERS).name,
  suspicious: rand() > 0.55,
}));

export type Phone = { id: string; number: string; ownerId: string; imei: string };
export const PHONES: Phone[] = Array.from({ length: 55 }, (_, i) => ({
  id: `PHN-${String(5000 + i)}`,
  number: `+91 ${String(rangeInt(rand, 6000000000, 9999999999)).replace(/(\d{5})(\d{5})/, "$1 $2")}`,
  ownerId: pick(rand, OFFENDERS).id,
  imei: `${rangeInt(rand, 100000000000000, 999999999999999)}`,
}));

export type Organization = { id: string; name: string; type: string; districtId: string };
export const ORGS: Organization[] = [
  { id: "ORG-01", name: "MG Road Gold Syndicate", type: "Suspected Ring", districtId: "BLR-U" },
  { id: "ORG-02", name: "Peenya Chop-Shop Network", type: "Vehicle Theft Ring", districtId: "BLR-U" },
  { id: "ORG-03", name: "Kalaburagi Interstate Gang", type: "Organized Crime", districtId: "KLB" },
  { id: "ORG-04", name: "Mysuru Cyber Cell Suspects", type: "Cyber Fraud", districtId: "MYS" },
  { id: "ORG-05", name: "Belagavi Highway Group", type: "Highway Robbery", districtId: "BGV" },
];