import { OFFENDERS, VEHICLES, PHONES, ACCOUNTS, ORGS } from "./entities";

export type GraphNode = {
  id: string; label: string;
  kind: "person" | "vehicle" | "phone" | "account" | "org";
  risk?: "Low" | "Medium" | "High" | "Critical";
  meta?: Record<string, string | number>;
};

export type GraphEdge = {
  id: string; source: string; target: string;
  kind: "owns" | "called" | "transferred_to" | "associate_of";
  weight?: number; at?: string;
};

const nodes: GraphNode[] = [];
const edges: GraphEdge[] = [];

for (const o of OFFENDERS.slice(0, 24)) {
  nodes.push({ id: o.id, label: o.name, kind: "person", risk: o.risk, meta: { priors: o.priors, district: o.district } });
}
for (const v of VEHICLES.slice(0, 15)) {
  nodes.push({ id: v.id, label: v.plate, kind: "vehicle", meta: { model: `${v.make} ${v.model}`, color: v.color } });
  if (v.ownerId) edges.push({ id: `E-${v.id}-owns`, source: v.ownerId, target: v.id, kind: "owns" });
}
for (const p of PHONES.slice(0, 20)) {
  nodes.push({ id: p.id, label: p.number, kind: "phone", meta: { imei: p.imei } });
  if (p.ownerId) edges.push({ id: `E-${p.id}-owns`, source: p.ownerId, target: p.id, kind: "owns" });
}
for (const a of ACCOUNTS.slice(0, 18)) {
  nodes.push({ id: a.id, label: `${a.bank} · ${a.number.slice(-4)}`, kind: "account", meta: { bank: a.bank, suspicious: a.suspicious ? 1 : 0 } });
  const holder = OFFENDERS.find((o) => o.name === a.holder);
  if (holder) edges.push({ id: `E-${a.id}-owns`, source: holder.id, target: a.id, kind: "owns" });
}
for (const g of ORGS) nodes.push({ id: g.id, label: g.name, kind: "org", meta: { type: g.type } });

const persons = nodes.filter((n) => n.kind === "person");
const phones = nodes.filter((n) => n.kind === "phone");
const accounts = nodes.filter((n) => n.kind === "account");

for (let i = 0; i < persons.length; i++) {
  const a = persons[i], b = persons[(i * 3 + 5) % persons.length];
  if (a.id !== b.id) edges.push({ id: `E-assoc-${i}`, source: a.id, target: b.id, kind: "associate_of", weight: 1 + (i % 4) });
}
for (let i = 0; i < phones.length; i++) {
  const a = phones[i], b = phones[(i * 5 + 3) % phones.length];
  if (a.id !== b.id) edges.push({ id: `E-call-${i}`, source: a.id, target: b.id, kind: "called", weight: 1 + (i % 8), at: new Date(Date.now() - i * 3600000).toISOString() });
}
for (let i = 0; i < accounts.length; i++) {
  const a = accounts[i], b = accounts[(i * 7 + 2) % accounts.length];
  if (a.id !== b.id) edges.push({ id: `E-txn-${i}`, source: a.id, target: b.id, kind: "transferred_to", weight: 5000 + i * 1300 });
}
for (let i = 0; i < persons.length; i++) {
  const p = persons[i], g = ORGS[i % ORGS.length];
  edges.push({ id: `E-org-${i}`, source: p.id, target: g.id, kind: "associate_of" });
}

export const GRAPH: { nodes: GraphNode[]; edges: GraphEdge[] } = { nodes, edges };