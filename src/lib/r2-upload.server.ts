import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/svg+xml"]);

function safeFileName(name: string) {
  const extension = name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const base = name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "image";
  return `${base}-${crypto.randomUUID()}.${extension}`;
}

export async function uploadAdminImage(formData: FormData, context: { userId: string; supabase: { rpc: (name: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }> } }) {
  const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (roleError) throw new Error(roleError.message);
  if (!isAdmin) throw new Error("Forbidden");

  const file = formData.get("file");
  const folderValue = formData.get("folder");
  if (!(file instanceof File)) throw new Error("একটি image file নির্বাচন করুন।");
  if (!ALLOWED_TYPES.has(file.type)) throw new Error("JPG, PNG, WebP, AVIF, GIF অথবা SVG image ব্যবহার করুন।");
  if (file.size > MAX_FILE_SIZE) throw new Error("Image সর্বোচ্চ 10MB হতে পারবে।");

  const accountId = process.env["R2_ACCOUNT_ID"];
  const accessKeyId = process.env["R2_ACCESS_KEY_ID"];
  const secretAccessKey = process.env["R2_SECRET_ACCESS_KEY"];
  const bucket = process.env["R2_BUCKET_NAME"];
  const publicUrl = process.env["R2_PUBLIC_URL"];
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) {
    throw new Error("R2 configuration অসম্পূর্ণ।");
  }

  const folder = typeof folderValue === "string" ? folderValue.replace(/[^a-z0-9-]/gi, "").slice(0, 30) : "images";
  const key = `${folder || "images"}/${safeFileName(file.name)}`;
  const client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: new Uint8Array(await file.arrayBuffer()),
    ContentType: file.type,
    CacheControl: "public, max-age=31536000, immutable",
  }));

  return { url: `${publicUrl.replace(/\/$/, "")}/${key}`, key, size: file.size };
}