import { handle } from "@/lib/api";
import { bookingWindow, monthAvailability } from "@/lib/availability";
import { AppError } from "@/lib/errors";
import { readData } from "@/lib/store";

export async function GET(request: Request) {
  return handle(async () => {
    const params = new URL(request.url).searchParams;
    const month = params.get("month") ?? "";
    if (!/^\d{4}-\d{2}$/.test(month)) {
      throw new AppError("month must be YYYY-MM");
    }
    const data = await readData();
    return { days: monthAvailability(data, month, params.get("space") ?? ""), window: bookingWindow(data) };
  });
}
