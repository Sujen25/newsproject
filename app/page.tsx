import Link from "next/link";
import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { HeartIcon, MessageCircleIcon } from "lucide-react";
import { AuthControls } from "@/components/auth-controls";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublishedArticles } from "@/data/articles";

const categories = ["World", "Politics", "Business", "Technology", "Science", "Sports", "Culture"];

type Story = Awaited<ReturnType<typeof getPublishedArticles>>[number];

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export default function Home() {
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
          <AuthControls />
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

        <Suspense fallback={<NewsSkeleton />}>
          <NewsSections />
        </Suspense>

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

async function NewsSections() {
  const articles = await getPublishedArticles();
  const topStories = categories
    .map((c) => articles.find((a) => a.categoryName === c))
    .filter((a): a is Story => Boolean(a));
  const [lead, ...rest] = topStories;

  return (
    <>
      {lead && (
        <section id="latest" className="mx-auto w-full max-w-6xl px-6 pb-16">
          <h2 className="mb-6 text-2xl font-bold tracking-tight">Top stories</h2>
          <div className="grid gap-6 lg:grid-cols-3">
            <article className="flex flex-col justify-end rounded-2xl bg-gradient-to-br from-zinc-900 to-zinc-700 p-8 text-white lg:col-span-2 lg:min-h-80">
              <span className="text-xs font-semibold uppercase tracking-widest text-red-400">{lead.categoryName}</span>
              <h3 className="mt-3 text-3xl font-bold leading-tight">
                <Link href={`/articles/${lead.slug}`} className="hover:underline">
                  {lead.title}
                </Link>
              </h3>
              <p className="mt-3 text-zinc-300">{lead.summary}</p>
              <span className="mt-4 flex items-center gap-4 text-sm text-zinc-400">
                <Stats story={lead} />
              </span>
            </article>
            <div className="flex flex-col gap-6">
              {rest.slice(0, 2).map((s) => (
                <StoryCard key={s.id} story={s} />
              ))}
            </div>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {rest.slice(2).map((s) => (
              <StoryCard key={s.id} story={s} />
            ))}
          </div>
        </section>
      )}

      <section className="w-full border-y border-zinc-200 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-6 text-2xl font-bold tracking-tight">Browse by topic</h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((c) => (
              <a key={c} href={`#${c.toLowerCase()}`} className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium hover:border-red-600 hover:text-red-600 dark:border-zinc-700">
                {c}
              </a>
            ))}
          </div>
        </div>
      </section>

      {categories.map((c) => (
        <section key={c} id={c.toLowerCase()} className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-12">
          <h2 className="mb-6 text-2xl font-bold tracking-tight">{c}</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles
              .filter((a) => a.categoryName === c)
              .map((s) => (
                <StoryCard key={s.id} story={s} />
              ))}
          </div>
        </section>
      ))}
    </>
  );
}

async function CurrentYear() {
  await io();
  return <>{new Date().getFullYear()}</>;
}

function Stats({ story }: { story: Story }) {
  return (
    <>
      {story.publishedAt && <span>{dateFormat.format(story.publishedAt)}</span>}
      <span className="flex items-center gap-1">
        <HeartIcon className="size-3.5" /> {story.likeCount}
      </span>
      <span className="flex items-center gap-1">
        <MessageCircleIcon className="size-3.5" /> {story.commentCount}
      </span>
    </>
  );
}

function StoryCard({ story }: { story: Story }) {
  return (
    <Card>
      <CardHeader>
        <Badge variant="secondary">{story.categoryName}</Badge>
        <CardTitle>
          <Link href={`/articles/${story.slug}`} className="hover:underline">
            {story.title}
          </Link>
        </CardTitle>
        <CardDescription>{story.summary}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center gap-4 text-xs text-muted-foreground">
        <Stats story={story} />
      </CardContent>
    </Card>
  );
}

function NewsSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 pb-16 md:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-40 w-full" />
      ))}
    </div>
  );
}
