"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { compressPhoto } from "@/lib/compress";
import {
  calculateQuote, EXTRAS, PACKAGE_IDS, PACKAGES, ZONE_LABELS, ZONES,
  type ExtraId, type PackageId, type Zone,
} from "@/lib/pricing";
import Field from "./Field";
import OrderSummary from "./OrderSummary";
import PhotoUploader from "./PhotoUploader";

const EMPTY = {
  parentName: "", phone: "", email: "", childName: "", childAge: "",
  secondChildName: "", secondChildAge: "",
  familyMembers: "", message: "", city: "", address: "",
};

export default function OrderForm({ initialPackage }: { initialPackage: PackageId }) {
  const [packageId, select] = useState<PackageId>(initialPackage);
  const pkg = PACKAGES[packageId];

  const [values, setValues] = useState(EMPTY);
  const [extras, setExtras] = useState<Record<ExtraId, boolean>>({ express: false, secondChild: false });
  const [zone, setZone] = useState<Zone>("tbilisi");
  const [files, setFiles] = useState<File[]>([]);
  const [consent, setConsent] = useState(false);
  const [busyText, setBusyText] = useState("");
  const [error, setError] = useState("");

  const photos = useMemo(() => files.slice(0, pkg.maxPhotos), [files, pkg.maxPhotos]);
  const quote = calculateQuote(packageId, extras, zone);

  // ბანკის გვერდიდან „უკან“ დაბრუნებისას ღილაკი არ უნდა დარჩეს დაბლოკილი
  useEffect(() => {
    const reset = () => setBusyText("");
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const bind = (name: keyof typeof EMPTY) => ({
    name,
    value: values[name],
    className: "input",
    onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (photos.length === 0) return setError("ატვირთეთ ბავშვის მინიმუმ ერთი ფოტო.");

    const form = new FormData();
    form.set("order", JSON.stringify({ ...values, packageId, extras, zone, consent }));
    try {
      setBusyText("ფოტოები მზადდება…");
      // სათითაოდ, რომ ტელეფონის მეხსიერება არ გადაივსოს
      for (const [i, file] of photos.entries()) {
        form.append("photos", await compressPhoto(file), `photo-${i}.jpg`);
      }
    } catch (e) {
      console.error(e);
      setError("ფოტო ვერ დამუშავდა. აირჩიეთ სხვა JPG ან PNG ფაილი.");
      return setBusyText("");
    }

    try {
      setBusyText("გადახდის გვერდი იხსნება…");
      const res = await fetch("/api/payments/bog/create", { method: "POST", body: form });
      const data = (await res.json().catch(() => ({}))) as { redirectUrl?: string; error?: string };
      if (!res.ok || !data.redirectUrl) {
        setError(data.error ?? "დაფიქსირდა შეცდომა. სცადეთ ხელახლა.");
        return setBusyText("");
      }
      window.location.assign(data.redirectUrl);
    } catch (e) {
      console.error(e);
      setError("ვერ მოხერხდა გაგზავნა. შეამოწმეთ ინტერნეტი და სცადეთ ხელახლა.");
      setBusyText("");
    }
  };

  return (
    <section className="wrap py-16 md:py-24">
      <h1 className="text-2xl font-semibold">შეკვეთა</h1>
      <form onSubmit={submit} className="mt-10 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="card space-y-8 p-6 sm:p-8">
          <fieldset>
            <legend className="text-sm">პაკეტი</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {PACKAGE_IDS.map((id) => (
                <label key={id} className="flex cursor-pointer items-center justify-between rounded-xl border border-line px-4 py-3 text-sm has-checked:border-green has-focus-visible:outline-2 has-focus-visible:outline-green">
                  <input type="radio" name="package" className="sr-only" checked={packageId === id} onChange={() => select(id)} />
                  <span>{PACKAGES[id].name}</span>
                  <span className="text-muted">{PACKAGES[id].price} ₾</span>
                </label>
              ))}
            </div>
          </fieldset>

          {!pkg.physical && (
            <fieldset className="space-y-3">
              <legend className="mb-3 text-sm">დამატებითი სერვისები</legend>
              {(Object.keys(EXTRAS) as ExtraId[]).map((key) => (
                <label key={key} className="flex items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-green"
                    checked={extras[key]}
                    onChange={(e) => setExtras((x) => ({ ...x, [key]: e.target.checked }))}
                  />
                  <span className="flex-1">{EXTRAS[key].label}</span>
                  <span className="text-muted">+{EXTRAS[key].price} ₾</span>
                </label>
              ))}
            </fieldset>
          )}

          {pkg.physical && (
            <fieldset>
              <legend className="text-sm">მიწოდების ზონა</legend>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {ZONES.map((z) => (
                  <label key={z} className="flex cursor-pointer justify-between rounded-xl border border-line px-4 py-3 text-sm has-checked:border-green has-focus-visible:outline-2 has-focus-visible:outline-green">
                    <input type="radio" name="zone" className="sr-only" checked={zone === z} onChange={() => setZone(z)} />
                    <span>{ZONE_LABELS[z]}</span>
                    <span className="text-muted">{pkg.delivery[z] ? `+${pkg.delivery[z]} ₾` : "უფასო"}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="მშობლის სახელი და გვარი">
              <input {...bind("parentName")} required minLength={3} autoComplete="name" placeholder="მაგ: ნინო ბერიძე" />
            </Field>
            <Field label="ტელეფონი (WhatsApp / Viber)">
              <input {...bind("phone")} required type="tel" autoComplete="tel" placeholder="5XX XX XX XX" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="ელფოსტა (მასზე მოგივათ ვიდეოს კოდი)">
                <input {...bind("email")} required type="email" autoComplete="email" placeholder="მაგ: nino@gmail.com" />
              </Field>
            </div>
            <Field label="ბავშვის სახელი">
              <input {...bind("childName")} required minLength={2} placeholder="მაგ: ლუკა" />
            </Field>
            <Field label="ბავშვის ასაკი">
              <input {...bind("childAge")} required type="number" min={1} max={17} inputMode="numeric" placeholder="მაგ: 5" />
            </Field>
            {!pkg.physical && extras.secondChild && (
              <>
                <Field label="მეორე ბავშვის სახელი">
                  <input {...bind("secondChildName")} required minLength={2} placeholder="მაგ: ანა" />
                </Field>
                <Field label="მეორე ბავშვის ასაკი">
                  <input {...bind("secondChildAge")} required type="number" min={1} max={17} inputMode="numeric" placeholder="მაგ: 7" />
                </Field>
              </>
            )}
          </div>

          <Field label="ოჯახის წევრების სახელები" optional>
            <input {...bind("familyMembers")} maxLength={200} placeholder="მაგ: დედა თამარი, მამა გიორგი, და მარიამი" />
          </Field>
          <Field label="რისთვის შეაქოს სანტამ / მინიშნება საჩუქარზე" optional>
            <textarea {...bind("message")} rows={4} maxLength={1000} placeholder="მაგ: კარგად სწავლობს ასოებს და დედას ეხმარება. ოცნებობს კონსტრუქტორზე." />
          </Field>

          {pkg.physical && (
            <div className="grid gap-5 sm:grid-cols-2">
              {zone === "region" && (
                <Field label="ქალაქი / სოფელი">
                  <input {...bind("city")} required minLength={2} autoComplete="address-level2" placeholder="მაგ: ქუთაისი" />
                </Field>
              )}
              <Field label={zone === "tbilisi" ? "ზუსტი მისამართი თბილისში" : "ზუსტი მისამართი"}>
                <input {...bind("address")} required minLength={5} autoComplete="street-address" placeholder="ქუჩა, კორპუსი, სართული, ბინა" />
              </Field>
            </div>
          )}

          <PhotoUploader files={photos} max={pkg.maxPhotos} onChange={setFiles} />

          <label className="flex items-start gap-3 text-sm text-muted">
            <input type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-green" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>ვადასტურებ, რომ ვარ ბავშვის მშობელი ან კანონიერი წარმომადგენელი და ვეთანხმები ფოტოებისა და მონაცემების გამოყენებას შეკვეთის შესასრულებლად.</span>
          </label>
        </div>

        <OrderSummary quote={quote} busyText={busyText} error={error} />
      </form>
    </section>
  );
}
