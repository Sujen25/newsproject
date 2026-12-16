import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertCircleIcon } from "lucide-react";
import { AutoRefresh } from "@/components/auto-refresh";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getDailyHoroscope } from "@/data/horoscope";
import { DEFAULT_SIGN, findSign, ZODIAC_SIGNS } from "@/lib/zodiac";

export const metadata: Metadata = {
  title: "Daily Horoscope – NewsProject",
  description: "Today's horoscope for every zodiac sign, always up to date.",
};

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export default function HoroscopePage({
  searchParams,
}: {
  searchParams: Promise<{ sign?: string }>;
}) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Daily horoscope</h1>
        <p className="text-muted-foreground">
          Today&apos;s reading for your sign, fetched live.
        </p>
      </div>
      <Suspense fallback={<HoroscopeSkeleton />}>
        <HoroscopeContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function HoroscopeContent({
  searchParams,
}: {
  searchParams: Promise<{ sign?: string }>;
}) {
  const { sign: signParam } = await searchParams;
  const selected =
    findSign(signParam) ?? ZODIAC_SIGNS.find((s) => s.name === DEFAULT_SIGN)!;
  const horoscope = await getDailyHoroscope(selected.name);

  return (
    <>
      <AutoRefresh intervalMs={REFRESH_INTERVAL_MS} />
      <nav
        aria-label="Zodiac signs"
        className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6"
      >
        {ZODIAC_SIGNS.map((s) => (
          <Button
            key={s.name}
            nativeButton={false}
            variant={s.name === selected.name ? "default" : "outline"}
            render={
              <Link
                href={`/horoscope?sign=${s.name.toLowerCase()}`}
                aria-current={s.name === selected.name ? "page" : undefined}
              />
            }
          >
            <span aria-hidden>{s.symbol}</span>
            {s.name}
          </Button>
        ))}
      </nav>

      {horoscope ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <span aria-hidden>{selected.symbol}</span>
              {selected.name}
            </CardTitle>
            <CardDescription className="flex items-center gap-2">
              {selected.dates}
              <Badge variant="secondary">
                <time dateTime={horoscope.date}>{horoscope.date}</time>
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="leading-7">{horoscope.text}</p>
          </CardContent>
        </Card>
      ) : (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Horoscope unavailable</AlertTitle>
          <AlertDescription>
            We couldn&apos;t load today&apos;s reading for {selected.name}.
            Please try again in a moment.
          </AlertDescription>
        </Alert>
      )}
    </>
  );
}

function HoroscopeSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {ZODIAC_SIGNS.map((s) => (
          <Skeleton key={s.name} className="h-8" />
        ))}
      </div>
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
