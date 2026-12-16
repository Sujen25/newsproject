import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";

const categories = ["World", "Politics", "Business", "Technology", "Science", "Sports", "Culture"];

const stories = [
  { category: "World", title: "Global leaders gather to chart a new climate agreement", excerpt: "Negotiators from over 100 countries open talks aimed at binding emissions targets.", time: "2 hours ago" },
  { category: "Technology", title: "The next wave of on-device AI is arriving in everyday apps", excerpt: "Smaller models are moving from the cloud to phones and laptops.", time: "4 hours ago" },
  { category: "Business", title: "Markets rally as inflation cools for third straight month", excerpt: "Analysts see room for rate cuts heading into the new year.", time: "5 hours ago" },
  { category: "Science", title: "Astronomers detect unusual signal from a distant galaxy", excerpt: "The finding could reshape models of early star formation.", time: "7 hours ago" },
  { category: "Sports", title: "Underdogs complete stunning comeback in championship final", excerpt: "A late goal sealed one of the biggest upsets in years.", time: "9 hours ago" },
  { category: "Culture", title: "Independent cinemas see a surprising box office revival", excerpt: "Audiences return for smaller, story-driven films.", time: "11 hours ago" },
];

export default function Home() {
  const [lead, ...rest] = stories;
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-black/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#" className="text-xl font-bold tracking-tight">
            News<span className="text-red-600">Project</span>
          </a>
          <nav className="hidden gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400 md:flex">
            {categories.map((c) => (
              <a key={c} href={`#${c.toLowerCase()}`} className="hover:text-zinc-950 dark:hover:text-white">
                {c}
              </a>
            ))}
            <Link href="/horoscope" className="hover:text-zinc-950 dark:hover:text-white">
              Horoscope
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 py-16 text-center md:py-24">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-red-600">Stay informed</p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            The news that matters, without the noise.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Concise, trustworthy reporting from around the world, delivered the moment it happens.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="#latest" className="rounded-full bg-zinc-900 px-6 py-3 font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-black dark:hover:bg-zinc-300">
              Read latest stories
            </a>
            <a href="#subscribe" className="rounded-full border border-zinc-300 px-6 py-3 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900">
              Get the newsletter
            </a>
          </div>
        </section>

        <section id="latest" className="mx-auto max-w-6xl px-6 pb-16">
          <h2 className="mb-6 text-2xl font-bold tracking-tight">Top stories</h2>
          <div className="grid gap-6 lg:grid-cols-3">
            <article className="flex flex-col justify-end rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-700 p-8 text-white lg:col-span-2 lg:min-h-80">
              <span className="text-xs font-semibold uppercase tracking-widest text-red-400">{lead.category}</span>
              <h3 className="mt-3 text-3xl font-bold leading-tight">{lead.title}</h3>
              <p className="mt-3 text-zinc-300">{lead.excerpt}</p>
              <span className="mt-4 text-sm text-zinc-400">{lead.time}</span>
            </article>
            <div className="flex flex-col gap-6">
              {rest.slice(0, 2).map((s) => (
                <Card key={s.title} {...s} />
              ))}
            </div>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {rest.slice(2).map((s) => (
              <Card key={s.title} {...s} />
            ))}
          </div>
        </section>

        <section className="border-y border-zinc-200 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="mb-6 text-2xl font-bold tracking-tight">Browse by topic</h2>
            <div className="flex flex-wrap gap-3">
              {categories.map((c) => (
                <a key={c} id={c.toLowerCase()} href="#" className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium hover:border-red-600 hover:text-red-600 dark:border-zinc-700">
                  {c}
                </a>
              ))}
            </div>
          </div>
        </section>

        <section id="subscribe" className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h2 className="text-3xl font-bold tracking-tight">Get the daily briefing</h2>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400">The top stories in your inbox every morning. Free, unsubscribe anytime.</p>
          <form className="mt-8 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="email" className="sr-only">Email address</label>
            <input
              id="email"
              type="email"
              required
              placeholder="you@example.com"
              className="flex-1 rounded-full border border-zinc-300 bg-white px-5 py-3 outline-none focus:border-red-600 dark:border-zinc-700 dark:bg-zinc-900"
            />
            <button type="submit" className="rounded-full bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700">
              Subscribe
            </button>
          </form>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800">
        ©{" "}
        <Suspense fallback={<span className="inline-block w-[4ch]" />}>
          <CurrentYear />
        </Suspense>{" "}
        NewsProject. All rights reserved.
      </footer>
    </div>
  );
}

async function CurrentYear() {
  await io();
  return <>{new Date().getFullYear()}</>;
}

function Card({ category, title, excerpt, time }: (typeof stories)[number]) {
  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950">
      <span className="text-xs font-semibold uppercase tracking-widest text-red-600">{category}</span>
      <h3 className="mt-2 text-lg font-semibold leading-snug">{title}</h3>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{excerpt}</p>
      <span className="mt-3 block text-xs text-zinc-500">{time}</span>
    </article>
  );
}
