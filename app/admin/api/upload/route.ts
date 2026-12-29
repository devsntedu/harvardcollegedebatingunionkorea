import { requireAdmin, rpc } from "@/lib/admin/db";
import { fileType, storageReady, store } from "@/lib/admin/storage";

const problem = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(request: Request) {
  // Only the admin site itself may upload.
  if (request.headers.get("sec-fetch-site") !== "same-origin") return problem("Upload from the admin site.", 403);
  await requireAdmin();
  if (!storageReady()) return problem("Uploading isn’t set up yet. Ask your developer to add the storage key.", 503);

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return problem("Choose a file first.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = fileType(bytes);
  if (!type) return problem("This kind of file isn’t supported. Use a JPG or PNG picture, an MP4 video or a PDF.");

  const size = (name: string) => Math.min(Math.max(Number(form.get(name)) || 0, 0), 20000) || null;
  try {
    const src = await store(bytes, type.ext, type.mime);
    const item = { kind: type.kind, src, name: file.name.replace(/\.\w+$/, "").slice(0, 200) || "Untitled", width: size("width"), height: size("height"), size: bytes.length };
    await rpc("debate_add_media", { p_item: item });
    return Response.json(item);
  } catch (error) {
    console.error("Upload failed:", error instanceof Error ? `${error.name}: ${error.message}` : error);
    return problem("The upload didn’t work. Please try again.", 502);
  }
}
