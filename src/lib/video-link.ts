export type VideoSource =
  | { kind: "drive"; embedUrl: string; downloadUrl: string }
  | { kind: "file"; url: string };

const DRIVE_ID = /^[A-Za-z0-9_-]{10,}$/;

/** იღებს Google Drive-ის ფაილის ბმულს ან პირდაპირ .mp4/.webm/.mov ბმულს */
export function parseVideoUrl(raw: string): VideoSource | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;

  if (url.hostname === "drive.google.com") {
    const id = url.pathname.match(/^\/file\/d\/([^/]+)/)?.[1] ?? url.searchParams.get("id");
    if (!id || !DRIVE_ID.test(id)) return null;
    return {
      kind: "drive",
      embedUrl: `https://drive.google.com/file/d/${id}/preview`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${id}`,
    };
  }

  if (/\.(mp4|webm|mov|m4v)$/i.test(url.pathname)) return { kind: "file", url: url.toString() };
  return null;
}
