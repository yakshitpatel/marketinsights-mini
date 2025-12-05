import { put, del, list } from "@vercel/blob";

export interface UploadResult {
  url: string;
  pathname: string;
}

export async function uploadFile(
  file: File | Buffer,
  pathname: string
): Promise<UploadResult> {
  const blob = await put(pathname, file, {
    access: "public",
    addRandomSuffix: true,
  });

  return {
    url: blob.url,
    pathname: blob.pathname,
  };
}

export async function uploadPdf(
  buffer: Buffer,
  storeName: string,
  reportType: string
): Promise<UploadResult> {
  const timestamp = Date.now();
  const sanitizedName = storeName.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
  const pathname = `reports/${sanitizedName}_${reportType.toLowerCase()}_${timestamp}.pdf`;

  return uploadFile(buffer, pathname);
}

export async function uploadOriginalFile(file: File): Promise<UploadResult> {
  const timestamp = Date.now();
  const ext = file.name.split(".").pop() ?? "file";
  const pathname = `uploads/original_${timestamp}.${ext}`;

  return uploadFile(file, pathname);
}

export async function deleteBlob(url: string): Promise<void> {
  await del(url);
}

export async function listBlobs(prefix?: string): Promise<
  Array<{
    url: string;
    pathname: string;
    size: number;
    uploadedAt: Date;
  }>
> {
  const result = await list({ prefix });

  return result.blobs.map((blob) => ({
    url: blob.url,
    pathname: blob.pathname,
    size: blob.size,
    uploadedAt: blob.uploadedAt,
  }));
}

export async function listReports(): Promise<
  Array<{
    url: string;
    pathname: string;
    size: number;
    uploadedAt: Date;
  }>
> {
  return listBlobs("reports/");
}
