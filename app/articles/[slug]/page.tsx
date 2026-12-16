import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { SignInButton } from "@clerk/nextjs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AuthControls } from "@/components/auth-controls";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CommentForm } from "@/components/comment-form";
import { DeleteCommentButton } from "@/components/delete-comment-button";
import { LikeButton } from "@/components/like-button";
import { getPublishedArticleBySlug } from "@/data/articles";
import { getApprovedComments } from "@/data/comments";
import { getLikeCount, hasUserLiked } from "@/data/likes";

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const dateTimeFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export async function generateMetadata({
  params,
}: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  return article
    ? { title: `${article.title} – NewsProject`, description: article.summary ?? undefined }
    : {};
}

export default function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" render={<Link href="/" />} nativeButton={false}>
          ← Back to news
        </Button>
        <AuthControls />
      </div>
      <Suspense fallback={<ArticleSkeleton />}>
        <Article params={params} />
      </Suspense>
    </main>
  );
}

async function Article({ params }: Pick<PageProps<"/articles/[slug]">, "params">) {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) notFound();

  return (
    <>
      <article className="flex flex-col gap-4">
        <Badge variant="secondary" className="self-start">
          {article.categoryName}
        </Badge>
        <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">{article.title}</h1>
        {article.publishedAt && (
          <time className="text-sm text-muted-foreground" dateTime={article.publishedAt.toISOString()}>
            {dateFormat.format(article.publishedAt)}
          </time>
        )}
        <div className="flex flex-col gap-4 text-base leading-7">
          {article.content.split("\n\n").map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </article>
      <Separator />
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <Engagement articleId={article.id} />
      </Suspense>
    </>
  );
}

async function Engagement({ articleId }: { articleId: number }) {
  const { userId } = await auth();
  const [likeCount, liked, comments] = await Promise.all([
    getLikeCount(articleId),
    userId ? hasUserLiked(userId, articleId) : Promise.resolve(false),
    getApprovedComments(articleId),
  ]);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <LikeButton articleId={articleId} liked={liked} count={likeCount} isSignedIn={Boolean(userId)} />
      </div>

      <h2 className="text-xl font-semibold">Comments ({comments.length})</h2>

      {userId ? (
        <CommentForm articleId={articleId} />
      ) : (
        <Card size="sm">
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-muted-foreground">Sign in to join the conversation.</span>
            <SignInButton mode="modal">
              <Button variant="outline">Sign in</Button>
            </SignInButton>
          </CardContent>
        </Card>
      )}

      {comments.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No comments yet</EmptyTitle>
            <EmptyDescription>Be the first to share your thoughts.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-4">
          {comments.map((comment) => (
            <li key={comment.id}>
              <Card size="sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Avatar size="sm">
                      <AvatarFallback>{comment.userName.slice(0, 1).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-1 flex-col">
                      <CardTitle>{comment.userName}</CardTitle>
                      <CardDescription>{dateTimeFormat.format(comment.createdAt)} UTC</CardDescription>
                    </div>
                    {comment.userId === userId && <DeleteCommentButton commentId={comment.id} />}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap break-words">{comment.body}</p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ArticleSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
