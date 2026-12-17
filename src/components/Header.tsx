"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/packages", label: "პაკეტები" },
  { href: "/gift-box", label: "სასაჩუქრე ბოქსი" },
  { href: "/order", label: "შეკვეთა" },
  { href: "/#faq", label: "კითხვები" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="font-serif text-2xl font-bold text-red"
        >
          MySanta
        </Link>

        {/* დესკტოპის ნავიგაცია */}
        <nav
          aria-label="მთავარი ნავიგაცია"
          className="hidden items-center gap-8 md:ml-auto md:mr-8 md:flex"
        >
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              className={`text-sm transition-colors ${
                pathname === l.href
                  ? "font-medium text-red"
                  : "text-muted hover:text-fg"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/account/login"
            onClick={() => setOpen(false)}
            className="btn-primary px-4 py-2 text-sm md:px-5"
          >
            კაბინეტი
          </Link>

          {/* მობილურის მენიუს ღილაკი */}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-label={open ? "მენიუს დახურვა" : "მენიუს გახსნა"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line text-fg md:hidden"
          >
            {open ? (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* მობილურის ჩამოსაშლელი მენიუ */}
      {open && (
        <nav
          aria-label="მობილური ნავიგაცია"
          className="border-t border-line bg-bg md:hidden"
        >
          <div className="wrap flex flex-col gap-1 py-3">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === l.href ? "page" : undefined}
                className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  pathname === l.href
                    ? "bg-red/10 text-red"
                    : "text-fg hover:bg-card"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
