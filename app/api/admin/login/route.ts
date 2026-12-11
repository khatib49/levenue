import { cookies, headers } from "next/headers";
import { handle, readBody } from "@/lib/api";
import { SESSION_COOKIE, signIn } from "@/lib/auth";

export async function POST(request: Request) {
  return handle(async () => {
    const body = await readBody(request);
    const headerList = await headers();
    // The proxy in front of the app appends the real client address last; earlier entries come from the caller.
    const clientKey = headerList.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
    const { token, maxAge } = signIn(typeof body.password === "string" ? body.password : "", clientKey);
    (await cookies()).set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });
    return { ok: true };
  });
}
