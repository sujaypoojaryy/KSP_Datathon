import { DISTRICTS } from "./districts";

export type Station = { id: string; name: string; districtId: string };

const STATION_NAMES = [
  "Central", "Cantonment", "City Market", "MG Road", "Vidhana Soudha", "Ashok Nagar", "Yeshwanthpur",
  "Whitefield", "Electronic City", "Koramangala", "Jayanagar", "HSR Layout", "Marathahalli", "Indiranagar",
  "Basavanagudi", "K.R. Puram", "Sadashivanagar", "Malleshwaram", "Rajajinagar", "Kengeri",
];

export const STATIONS: Station[] = DISTRICTS.flatMap((d, di) => {
  const count = di < 4 ? 5 : 2;
  return Array.from({ length: count }, (_, i) => ({
    id: `${d.id}-PS${i + 1}`,
    name: `${STATION_NAMES[(di + i) % STATION_NAMES.length]} PS, ${d.name.split(" ")[0]}`,
    districtId: d.id,
  }));
});

export const STATION_MAP: Record<string, Station> = Object.fromEntries(STATIONS.map((s) => [s.id, s]));