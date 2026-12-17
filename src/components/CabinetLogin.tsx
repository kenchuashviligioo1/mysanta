"use client";

import { useActionState } from "react";
import { customerLogin } from "@/app/account/actions";

export default function CabinetLogin() {
  const [error, action, pending] = useActionState(customerLogin, "");

  return (
    <form action={action} className="card mx-auto w-full max-w-md space-y-5 p-8">
      <div>
        <h1 className="text-2xl font-bold">შენი კაბინეტი</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          შეიყვანე ელფოსტა და კოდი, რომელიც ვიდეოს მზადყოფნის შემდეგ მეილზე მოგივიდა.
        </p>
      </div>
      <label className="block text-sm">
        ელფოსტა
        <input name="email" type="email" required autoComplete="email" placeholder="nino@gmail.com" className="input" />
      </label>
      <label className="block text-sm">
        კოდი
        <input
          name="code"
          required
          autoComplete="one-time-code"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="XXXX-XXXX"
          className="input uppercase tracking-widest"
        />
      </label>
      {error && <p role="alert" className="text-sm text-red">{error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "მოწმდება…" : "შესვლა"}
      </button>
    </form>
  );
}
