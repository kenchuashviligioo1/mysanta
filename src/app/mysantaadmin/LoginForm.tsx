"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, "");

  return (
    <form action={action} className="card mx-auto w-full max-w-sm space-y-5 p-8">
      <h1 className="text-2xl font-bold">ადმინ პანელი</h1>
      <label className="block text-sm">
        მეილი
        <input name="email" type="email" required autoComplete="username" className="input" />
      </label>
      <label className="block text-sm">
        პაროლი
        <input name="password" type="password" required autoComplete="current-password" className="input" />
      </label>
      {error && <p role="alert" className="text-sm text-red">{error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "მოწმდება…" : "შესვლა"}
      </button>
    </form>
  );
}
