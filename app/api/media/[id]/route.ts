import { getMedia } from "@/lib/store";

export async function GET(_request: Request, context: RouteContext<"/api/media/[id]">) {
  const media = await getMedia((await context.params).id.replace(/[^\w-]/g, ""));
  if (!media) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(Buffer.from(media.data, "base64"), {
    headers: { "content-type": media.mime, "cache-control": "public, max-age=31536000, immutable" },
  });
}
