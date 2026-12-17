"use client";

import { createContext, useContext, useState } from "react";
import type { PackageId } from "@/lib/pricing";

const SelectionContext = createContext<{ packageId: PackageId; select: (id: PackageId) => void } | null>(null);

export function SelectionProvider({ children }: { children: React.ReactNode }) {
  const [packageId, select] = useState<PackageId>("box");
  return <SelectionContext.Provider value={{ packageId, select }}>{children}</SelectionContext.Provider>;
}

export function useSelection() {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error("useSelection must be used inside SelectionProvider");
  return ctx;
}
