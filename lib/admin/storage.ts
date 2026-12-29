import "server-only";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const bucket = process.env.DEBATE_S3_BUCKET ?? "sntenglish-public";
const region = process.env.DEBATE_S3_REGION ?? "ap-southeast-2";
const publicUrl = process.env.NEXT_PUBLIC_DEBATE_MEDIA_URL ?? `https://${bucket}.s3.${region}.amazonaws.com`;

export const storageReady = () => Boolean(process.env.DEBATE_S3_ACCESS_KEY_ID && process.env.DEBATE_S3_SECRET_ACCESS_KEY);

const starts = (bytes: Uint8Array, text: string, at = 0) => [...text].every((c, i) => bytes[at + i] === c.charCodeAt(0));

/** Recognizes a file by its contents, not its name. */
export function fileType(bytes: Uint8Array) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { kind: "image", ext: "jpg", mime: "image/jpeg" } as const;
  if (starts(bytes, "PNG", 1)) return { kind: "image", ext: "png", mime: "image/png" } as const;
  if (starts(bytes, "RIFF") && starts(bytes, "WEBP", 8)) return { kind: "image", ext: "webp", mime: "image/webp" } as const;
  if (starts(bytes, "ftyp", 4) && !starts(bytes, "heic", 8) && !starts(bytes, "avif", 8)) return { kind: "video", ext: "mp4", mime: "video/mp4" } as const;
  if (starts(bytes, "%PDF-")) return { kind: "file", ext: "pdf", mime: "application/pdf" } as const;
  return null;
}

/** Saves a file under debate/ in the public bucket and returns its web address. */
export async function store(bytes: Uint8Array, ext: string, mime: string) {
  const client = new S3Client({
    region,
    credentials: { accessKeyId: process.env.DEBATE_S3_ACCESS_KEY_ID!, secretAccessKey: process.env.DEBATE_S3_SECRET_ACCESS_KEY! },
    // Lets tests use a stand-in instead of AWS.
    ...(process.env.DEBATE_S3_ENDPOINT && { endpoint: process.env.DEBATE_S3_ENDPOINT, forcePathStyle: true }),
  });
  const key = `debate/${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: mime, CacheControl: "public, max-age=31536000, immutable" }));
  return `${publicUrl}/${key}`;
}
