// Shared constants: Karachi areas, issue types, geo helpers.
// (Report data itself lives in MongoDB — see lib/mongo.js.)
export const AREAS = [
  { name: "Gulshan-e-Iqbal", zone: "Karachi East", lat: 24.9180, lng: 67.0971, x: 62, y: 38 },
  { name: "Gulistan-e-Johar", zone: "Karachi East", lat: 24.9132, lng: 67.1372, x: 70, y: 30 },
  { name: "Shah Faisal Colony", zone: "Karachi East", lat: 24.8746, lng: 67.1450, x: 66, y: 50 },
  { name: "PECHS", zone: "Karachi East", lat: 24.8716, lng: 67.0624, x: 52, y: 52 },
  { name: "Korangi", zone: "Korangi / Malir", lat: 24.8294, lng: 67.1211, x: 74, y: 62 },
  { name: "Landhi", zone: "Korangi / Malir", lat: 24.8503, lng: 67.1853, x: 82, y: 56 },
  { name: "Malir", zone: "Korangi / Malir", lat: 24.8934, lng: 67.1961, x: 84, y: 42 },
  { name: "Lyari", zone: "Karachi South", lat: 24.8646, lng: 67.0073, x: 30, y: 62 },
  { name: "Saddar", zone: "Karachi South", lat: 24.8546, lng: 67.0283, x: 38, y: 58 },
  { name: "Clifton", zone: "Karachi South", lat: 24.8138, lng: 67.0300, x: 34, y: 76 },
  { name: "Defence (DHA)", zone: "Karachi South", lat: 24.7934, lng: 67.0652, x: 44, y: 74 },
  { name: "Kemari", zone: "Karachi South", lat: 24.8224, lng: 66.9750, x: 22, y: 70 },
  { name: "Nazimabad", zone: "Karachi Central", lat: 24.9160, lng: 67.0330, x: 42, y: 36 },
  { name: "North Karachi", zone: "Karachi Central", lat: 24.9784, lng: 67.0643, x: 44, y: 18 },
  { name: "Orangi Town", zone: "Karachi West", lat: 24.9455, lng: 66.9921, x: 24, y: 34 },
  { name: "Baldia Town", zone: "Karachi West", lat: 24.9143, lng: 66.9585, x: 16, y: 48 },
];

export const KARACHI_CENTER = { lat: 24.8900, lng: 67.0700 };

export function areaByName(name) {
  return AREAS.find((a) => a.name === name) || AREAS[0];
}

// Great-circle distance in km.
export function distanceKm(a, b) {
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function nearestArea(lat, lng) {
  let best = AREAS[0], bestKm = Infinity;
  for (const a of AREAS) {
    const km = distanceKm({ lat, lng }, a);
    if (km < bestKm) { bestKm = km; best = a; }
  }
  return { area: best, km: bestKm };
}

export const googleMapsUrl = (lat, lng) => `https://www.google.com/maps?q=${lat},${lng}`;

export const TYPES = [
  { id: "leakage", label: "Pipeline Leakage / Burst", urdu: "Pipe leak / phat gaya" },
  { id: "no_supply", label: "No Water Supply", urdu: "Paani nahi aa raha" },
  { id: "flooding", label: "Flooding / Rain Water", urdu: "Barish ka paani / sailaab" },
  { id: "contaminated", label: "Contaminated Water", urdu: "Ganda paani" },
  { id: "illegal", label: "Illegal Hydrant / Tanker", urdu: "Ghair qanooni hydrant" },
];
