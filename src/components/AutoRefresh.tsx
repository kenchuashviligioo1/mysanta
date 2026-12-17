"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** სანამ ბანკი პასუხს ადასტურებს, გვერდი რამდენჯერმე თავად ახლდება */
export default function AutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    let attempts = 0;
    const timer = setInterval(() => {
      router.refresh();
      if (++attempts >= 12) clearInterval(timer);
    }, 5000);
    return () => clearInterval(timer);
  }, [router]);

  return null;
}
