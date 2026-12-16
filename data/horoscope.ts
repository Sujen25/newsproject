import "server-only";
import type { ZodiacSignName } from "@/lib/zodiac";

const HOROSCOPE_API_URL =
  "https://horoscope-app-api.vercel.app/api/v1/get-horoscope/daily";

export type DailyHoroscope = {
  sign: ZodiacSignName;
  date: string;
  text: string;
};

// Always fetched fresh (no caching) so readers see today's reading.
// Returns null when the upstream API is unavailable or returns bad data.
export async function getDailyHoroscope(
  sign: ZodiacSignName,
): Promise<DailyHoroscope | null> {
  try {
    const res = await fetch(`${HOROSCOPE_API_URL}?sign=${sign}&day=TODAY`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;

    const json: unknown = await res.json();
    const data = (json as { data?: { date?: unknown; horoscope?: unknown } })
      ?.data;
    if (typeof data?.horoscope !== "string" || typeof data.date !== "string") {
      return null;
    }
    return { sign, date: data.date, text: data.horoscope };
  } catch {
    return null;
  }
}
