"use client";

import { useActionState } from "react";
import { saveVideo, sendNotification } from "./actions";

export default function AdminVideo({
  orderId,
  videoUrl,
  blocker,
  notifiedAt,
  testCode,
}: {
  orderId: string;
  videoUrl: string;
  blocker: string;
  notifiedAt: string;
  testCode: string;
}) {
  const [saveMsg, saveAction, saving] = useActionState(saveVideo, "");
  const [sendMsg, sendAction, sending] = useActionState(sendNotification, "");

  return (
    <div className="space-y-4 rounded-xl bg-tint p-4">
      <h3 className="font-medium">ვიდეო და კლიენტის დადასტურება</h3>

      <form action={saveAction} key={videoUrl} className="space-y-2">
        <input type="hidden" name="orderId" value={orderId} />
        <label className="block text-xs text-muted">
          Google Drive-ის ბმული (წვდომა: „ყველა, ვისაც აქვს ბმული“) ან პირდაპირი .mp4 ბმული
          <input name="videoUrl" defaultValue={videoUrl} placeholder="https://drive.google.com/file/d/…" className="input" />
        </label>
        <button type="submit" disabled={saving} className="btn-line">{saving ? "ინახება…" : "ბმულის შენახვა"}</button>
        {saveMsg && <p role="status" className="text-xs">{saveMsg}</p>}
      </form>

      <form action={sendAction} className="space-y-2 border-t border-line pt-4">
        <input type="hidden" name="orderId" value={orderId} />
        <button
          type="submit"
          disabled={sending || !!blocker}
          className="btn-primary"
          onClick={(e) => {
            if (notifiedAt && !confirm("მეილი უკვე გაიგზავნა. ახალი კოდი გაიცემა და ძველი აღარ იმუშავებს. გავაგზავნო?")) e.preventDefault();
          }}
        >
          {sending ? "იგზავნება…" : notifiedAt ? "ხელახლა გაგზავნა (ახალი კოდით)" : "დადასტურება და მეილის გაგზავნა"}
        </button>
        {blocker && <p className="text-xs text-red">{blocker}</p>}
        {notifiedAt && <p className="text-xs text-muted">ბოლოს გაიგზავნა: {notifiedAt}</p>}
        {sendMsg && <p role="status" className="text-xs">{sendMsg}</p>}
        {testCode && (
          <p className="rounded-lg border border-dashed border-honey bg-white p-3 text-sm">
            <span className="rounded bg-honey/40 px-1.5 py-0.5 text-xs font-bold text-berry">TEST</span>{" "}
            კლიენტის კოდი: <strong className="tracking-widest">{testCode}</strong>
          </p>
        )}
      </form>
    </div>
  );
}
