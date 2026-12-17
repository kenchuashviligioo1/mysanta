import "server-only";
import type { Timestamp } from "firebase-admin/firestore";
import { db } from "./firebase-admin";
import type { OrderRecord } from "./orders";

export const LIST_LIMIT = 200;

export interface AdminOrder extends OrderRecord {
  id: string;
  createdAt?: Timestamp;
  paidAt?: Timestamp;
  notifiedAt?: Timestamp;
  testAccessCode?: string;
  payment?: {
    bankStatus?: string;
    needsReview?: boolean;
    test?: boolean;
    rejectReason?: string | null;
    method?: string | null;
    transactionId?: string | null;
    cardType?: string | null;
    maskedPayer?: string | null;
    codeDescription?: string | null;
  };
}

export async function listOrders(): Promise<AdminOrder[]> {
  const snap = await db().collection("orders").orderBy("createdAt", "desc").limit(LIST_LIMIT).get();
  return snap.docs.map((doc) => ({ ...(doc.data() as Omit<AdminOrder, "id">), id: doc.id }));
}
