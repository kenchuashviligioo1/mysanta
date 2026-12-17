"use client";

import { useActionState, useEffect, useRef } from "react";
import { EXTRAS, PACKAGES, type ExtraId, type PackageId } from "@/lib/pricing";
import { createManualOrder, type CreateOrderState } from "./actions";

const initialState: CreateOrderState = { ok: false, message: "" };

export default function CreateOrderForm() {
  const [state, action, pending] = useActionState(
    createManualOrder,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <details className="card mt-6">
      <summary className="cursor-pointer p-4 text-sm font-semibold">
        + შეკვეთის ხელით დამატება
      </summary>

      <form
        ref={formRef}
        action={action}
        className="space-y-4 border-t border-line p-5 text-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-muted">პაკეტი *</span>
            <select
              name="packageId"
              required
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            >
              {(Object.keys(PACKAGES) as PackageId[]).map((id) => (
                <option key={id} value={id}>
                  {PACKAGES[id].name} ({PACKAGES[id].price} ₾)
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-muted">გადახდის სტატუსი *</span>
            <select
              name="status"
              defaultValue="PAID"
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            >
              <option value="PAID">გადახდილია</option>
              <option value="PENDING_PAYMENT">გადაუხდელი</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-muted">მშობლის სახელი *</span>
            <input
              name="parentName"
              required
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted">ტელეფონი *</span>
            <input
              name="phone"
              required
              placeholder="599 00 00 00"
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted">ელფოსტა (ვიდეოს გასაგზავნად)</span>
            <input
              name="email"
              type="email"
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted">თანხა ხელით (არასავალდებულო)</span>
            <input
              name="customTotal"
              type="number"
              step="0.01"
              placeholder="ავტომატურად პაკეტის ფასი"
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted">ბავშვის სახელი *</span>
            <input
              name="childName"
              required
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted">ბავშვის ასაკი *</span>
            <input
              name="childAge"
              required
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted">მეორე ბავშვის სახელი</span>
            <input
              name="secondChildName"
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted">მეორე ბავშვის ასაკი</span>
            <input
              name="secondChildAge"
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted">ქალაქი (ფიზიკური ყუთისთვის)</span>
            <input
              name="city"
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-muted">მისამართი</span>
            <input
              name="address"
              className="w-full rounded-lg border border-line bg-bg px-3 py-2"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-muted">ოჯახის წევრები</span>
          <input
            name="familyMembers"
            className="w-full rounded-lg border border-line bg-bg px-3 py-2"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-muted">შექება / საჩუქარი / კომენტარი</span>
          <textarea
            name="message"
            rows={2}
            className="w-full rounded-lg border border-line bg-bg px-3 py-2"
          />
        </label>

        <div className="space-y-1">
          <span className="text-muted">დამატებები</span>
          <div className="flex flex-wrap gap-4 pt-1">
            {(Object.keys(EXTRAS) as ExtraId[]).map((key) => (
              <label key={key} className="flex items-center gap-2">
                <input type="checkbox" name={`extra_${key}`} />
                <span>
                  {EXTRAS[key].label} (+{EXTRAS[key].price} ₾)
                </span>
              </label>
            ))}
          </div>
        </div>

        {state.message && (
          <p
            className={`text-sm font-medium ${state.ok ? "text-emerald-700" : "text-red"}`}
          >
            {state.message}
          </p>
        )}

        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "ინახება..." : "შეკვეთის დამატება"}
        </button>
      </form>
    </details>
  );
}
