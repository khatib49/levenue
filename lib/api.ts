import "server-only";
import { AppError } from "./errors";

/** Runs a route handler body and answers with its result as JSON, or with the error's message and status. */
export async function handle(run: () => unknown | Promise<unknown>): Promise<Response> {
  try {
    const result = await run();
    return Response.json(result ?? { ok: true });
  } catch (error) {
    if (error instanceof AppError) {
      return Response.json({ message: error.message }, { status: error.status });
    }
    if (error instanceof SyntaxError) {
      return Response.json({ message: "Invalid request" }, { status: 400 });
    }
    console.error(error);
    return Response.json({ message: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/** Reads a JSON object body; anything else answers 400. */
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json();
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new AppError("Invalid request");
  }
  return body as Record<string, unknown>;
}
