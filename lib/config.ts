export const tournament = {
  name: "HerSmash",
  year: 2027,
  dateISO: "2027-03-14",
  start: "08h00",
  end: "17h30",
  timezone: "Europe/Zurich",
  closeAt: "2027-03-14T08:00:00+01:00",
  capacity: 500,
  venue: {
    name: "Salle Omnisports du Vieux-Moulin",
    address: "Route des Plaines-du-Loup 6",
    city: "1018 Lausanne",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Salle+Omnisports+du+Vieux-Moulin+Route+des+Plaines-du-Loup+6+1018+Lausanne",
    mapsEmbed:
      "https://www.openstreetmap.org/export/embed.html?bbox=6.6185%2C46.5285%2C6.6375%2C46.5400&layer=mapnik&marker=46.5342%2C6.62792",
  },
  organizer: {
    name: "Badminton Lausanne Association",
    short: "BLA",
    clubAddress: "Chemin du Viaduc 12, 1008 Prilly",
    phones: ["079 697 00 45", "078 824 95 65"],
    emails: ["caro.racloz@outlook.com", "indira.dickhauser@bluewin.ch"],
    web: "https://www.badmintonlausanne.ch/le-club",
    instagram: "https://www.instagram.com/badmintonlausanne",
  },
  prices: {
    doubles: 10,
    aperitif: 10,
    currency: "CHF" as const,
  },
  levelIds: ["beginner", "intermediate", "advanced"] as const,
  scheduleTimes: [
    "08h00",
    "08h15 – 09h15",
    "09h30 – 12h00",
    "12h00 – 13h30",
    "13h30 – 16h00",
    "16h00 – 17h30",
  ] as const,
  partnerTiers: [
    { id: "bronze", from: 250 },
    { id: "silver", from: 750 },
    { id: "gold", from: 2000 },
  ] as const,
} as const;

export type LevelId = (typeof tournament.levelIds)[number];
export type PartnerTierId = (typeof tournament.partnerTiers)[number]["id"];

export function formatChf(amount: number) {
  return `CHF ${amount.toFixed(0)}.–`;
}

export function isRegistrationOpen(now = new Date()) {
  return now.getTime() < new Date(tournament.closeAt).getTime();
}
