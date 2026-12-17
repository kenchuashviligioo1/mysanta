import { PACKAGE_IDS, PACKAGES, ZONES, type PackageId, type Zone } from "./pricing";
import { MAX_PHOTO_BYTES } from "./photo-rules";

export interface OrderInput {
  packageId: PackageId;
  extras: { express: boolean; secondChild: boolean };
  zone: Zone;
  parentName: string;
  phone: string;
  email: string;
  childName: string;
  childAge: number;
  secondChildName: string;
  secondChildAge: number | null;
  familyMembers: string;
  message: string;
  city: string;
  address: string;
  consent: boolean;
}

export type ValidationResult = { ok: true; data: OrderInput } | { ok: false; error: string };

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const age = (value: unknown) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 17 ? n : null;
};

export function validateOrder(raw: unknown): ValidationResult {
  const fail = (error: string): ValidationResult => ({ ok: false, error });
  if (!raw || typeof raw !== "object") return fail("არასწორი მოთხოვნა.");
  const r = raw as Record<string, unknown>;

  const packageId = r.packageId as PackageId;
  if (!PACKAGE_IDS.includes(packageId)) return fail("აირჩიეთ პაკეტი.");
  const pkg = PACKAGES[packageId];

  const zone = r.zone as Zone;
  if (!ZONES.includes(zone)) return fail("აირჩიეთ მიწოდების ზონა.");

  const rawExtras = (r.extras ?? {}) as Record<string, unknown>;
  const extras = {
    express: !pkg.physical && rawExtras.express === true,
    secondChild: !pkg.physical && rawExtras.secondChild === true,
  };

  const parentName = text(r.parentName, 80);
  if (parentName.length < 3) return fail("მიუთითეთ მშობლის სახელი და გვარი.");

  const phone = text(r.phone, 30).replace(/[\s()-]/g, "");
  if (!/^\+?\d{9,15}$/.test(phone)) return fail("მიუთითეთ სწორი ტელეფონის ნომერი.");

  const email = text(r.email, 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("მიუთითეთ სწორი ელფოსტა.");

  const childName = text(r.childName, 50);
  if (childName.length < 2) return fail("მიუთითეთ ბავშვის სახელი.");
  const childAge = age(r.childAge);
  if (childAge === null) return fail("ბავშვის ასაკი უნდა იყოს 1-დან 17 წლამდე.");

  const secondChildName = extras.secondChild ? text(r.secondChildName, 50) : "";
  const secondChildAge = extras.secondChild ? age(r.secondChildAge) : null;
  if (extras.secondChild && (secondChildName.length < 2 || secondChildAge === null))
    return fail("მიუთითეთ მეორე ბავშვის სახელი და ასაკი.");

  const city = pkg.physical ? (zone === "tbilisi" ? "თბილისი" : text(r.city, 60)) : "";
  const address = pkg.physical ? text(r.address, 200) : "";
  if (pkg.physical && (city.length < 2 || address.length < 5))
    return fail("მიუთითეთ ქალაქი და ზუსტი მისამართი.");

  if (r.consent !== true) return fail("საჭიროა თანხმობა ფოტოების დამუშავებაზე.");

  return {
    ok: true,
    data: {
      packageId, extras, zone, parentName, phone, email, childName, childAge,
      secondChildName, secondChildAge,
      familyMembers: text(r.familyMembers, 200),
      message: text(r.message, 1000),
      city, address, consent: true,
    },
  };
}

export async function readPhotos(
  entries: unknown[],
  max: number,
): Promise<{ ok: true; photos: Buffer[] } | { ok: false; error: string }> {
  if (entries.length < 1 || entries.length > max)
    return { ok: false, error: `ამ პაკეტისთვის ატვირთეთ 1-დან ${max}-მდე ფოტო.` };

  const photos: Buffer[] = [];
  for (const entry of entries) {
    const invalid = { ok: false as const, error: "ფოტო ვერ მივიღეთ. აირჩიეთ ხელახლა." };
    if (!(entry instanceof Blob) || entry.size > MAX_PHOTO_BYTES) return invalid;
    const buffer = Buffer.from(await entry.arrayBuffer());
    // JPEG-ის სიგნატურა
    if (buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) return invalid;
    photos.push(buffer);
  }
  return { ok: true, photos };
}
