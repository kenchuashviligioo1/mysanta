// ფასების ერთადერთი წყარო: იყენებს ფორმაც და სერვერიც.
export const PACKAGE_IDS = ["mini", "magic", "box", "royal"] as const;
export type PackageId = (typeof PACKAGE_IDS)[number];

export const ZONES = ["tbilisi", "region"] as const;
export type Zone = (typeof ZONES)[number];

export interface Package {
  id: PackageId;
  name: string;
  price: number;
  type: string;
  badge?: string;
  features: string[];
  maxPhotos: number;
  physical: boolean;
  delivery: Record<Zone, number>;
}

export const PACKAGES: Record<PackageId, Package> = {
  mini: {
    id: "mini",
    name: "მინი",
    price: 29,
    type: "ციფრული ვიდეო (~45–60 წმ)",
    features: [
      "სანტას მიმართვა სახელით და ასაკით",
      "1 ფოტო სანტას ჯადოსნურ წიგნში",
      "ზოგადი შექება და მილოცვა",
      "დამზადება: 24–48 საათი",
    ],
    maxPhotos: 1,
    physical: false,
    delivery: { tbilisi: 0, region: 0 },
  },
  magic: {
    id: "magic",
    name: "ჯადოსნური",
    price: 49,
    type: "ციფრული ვიდეო (~1.5–2 წთ)",
    features: [
      "ყველაფერი, რაც „მინიშია“",
      "2 ფოტო (ჯადოსნურ სფეროსა და წიგნში)",
      "ოჯახის წევრების ხსენება (დედა, მამა, და-ძმა)",
      "კონკრეტული შექება + მინიშნება საჩუქარზე",
      "დამზადება: 24–48 საათი",
    ],
    maxPhotos: 2,
    physical: false,
    delivery: { tbilisi: 0, region: 0 },
  },
  box: {
    id: "box",
    name: "სანტას ბოქსი",
    price: 85,
    type: "ვიდეო + ფიზიკური ბოქსი",
    badge: "ყველაზე მოთხოვნადი",
    features: [
      "„ჯადოსნური“ პერსონალური ვიდეო (~1.5 წთ)",
      "ფიზიკური სასაჩუქრე ყუთი ლაპლანდიიდან",
      "კეთილი ბავშვების სერტიფიკატი, წერილი და QR ბარათი",
      "სახელობითი ხის სათამაშო და ტკბილეული",
      "მიწოდება: 2–3 სამუშაო დღე (+5 ₾ თბილისი / +8 ₾ რეგიონები)",
    ],
    maxPhotos: 2,
    physical: true,
    delivery: { tbilisi: 5, region: 8 },
  },
  royal: {
    id: "royal",
    name: "სამეფო ზღაპარი",
    price: 129,
    type: "VIP ვიდეო (~4 წთ) + დიდი ბოქსი",
    features: [
      "სრული ტური სანტას სოფელში (25 სცენა)",
      "3–4 ფოტო სხვადასხვა ლოკაციაზე",
      "ინდივიდუალური სიუჟეტი",
      "გაფართოებული ბოქსი (ფოტო-მაგნიტი + მეტი ტკბილეული)",
      "მიტანა თბილისში უფასოა (რეგიონები +8 ₾)",
    ],
    maxPhotos: 4,
    physical: true,
    delivery: { tbilisi: 0, region: 8 },
  },
};

export const EXTRAS = {
  express: { label: "ექსპრეს დამზადება (6 საათში)", price: 15 },
  secondChild: { label: "მეორე ბავშვის დამატება ვიდეოში", price: 10 },
} as const;
export type ExtraId = keyof typeof EXTRAS;

export const ZONE_LABELS: Record<Zone, string> = { tbilisi: "თბილისი", region: "რეგიონი" };

export interface Quote {
  lines: { id: string; label: string; amount: number }[];
  total: number;
}

export function calculateQuote(
  packageId: PackageId,
  extras: Record<ExtraId, boolean>,
  zone: Zone,
): Quote {
  const pkg = PACKAGES[packageId];
  const lines: Quote["lines"] = [
    { id: `package-${pkg.id}`, label: `პაკეტი „${pkg.name}“`, amount: pkg.price },
  ];

  // დამატებები მხოლოდ ციფრულ პაკეტებზე
  if (!pkg.physical) {
    for (const key of Object.keys(EXTRAS) as ExtraId[]) {
      if (extras[key]) lines.push({ id: `extra-${key}`, label: EXTRAS[key].label, amount: EXTRAS[key].price });
    }
  } else {
    lines.push({ id: `delivery-${zone}`, label: `მიწოდება (${ZONE_LABELS[zone]})`, amount: pkg.delivery[zone] });
  }

  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0) };
}
