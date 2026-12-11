"use client";

/** Calls an admin endpoint and returns its JSON, throwing the server's message on failure. */
export async function api<T = unknown>(url: string, method: string = "GET", body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.message || `Request failed (${response.status})`);
  }
  return result as T;
}

/** Shrinks a photo in the browser (longest side 1800px, JPEG) and uploads it; returns its address. */
export async function uploadImage(file: File): Promise<string> {
  let upload: Blob = file;
  if (file.type !== "image/gif") {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    upload = await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not read the photo"))), "image/jpeg", 0.86));
  }
  const form = new FormData();
  form.append("file", new File([upload], "photo.jpg", { type: upload.type || "image/jpeg" }));
  const response = await fetch("/api/admin/media", { method: "POST", body: form });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || "Upload failed");
  }
  return result.url as string;
}
