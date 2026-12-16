import "server-only";
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { articleLikesTable } from "@/db/schema";

export async function getLikeCount(articleId: number) {
  const [row] = await db
    .select({ value: count() })
    .from(articleLikesTable)
    .where(eq(articleLikesTable.articleId, articleId));
  return row?.value ?? 0;
}

export async function hasUserLiked(userId: string, articleId: number) {
  const [row] = await db
    .select({ userId: articleLikesTable.userId })
    .from(articleLikesTable)
    .where(
      and(
        eq(articleLikesTable.userId, userId),
        eq(articleLikesTable.articleId, articleId),
      ),
    )
    .limit(1);
  return Boolean(row);
}

/** Removes the like if it exists, otherwise adds it. Returns the new state. */
export async function toggleLike(userId: string, articleId: number) {
  const removed = await db
    .delete(articleLikesTable)
    .where(
      and(
        eq(articleLikesTable.userId, userId),
        eq(articleLikesTable.articleId, articleId),
      ),
    )
    .returning({ userId: articleLikesTable.userId });

  if (removed.length > 0) {
    return { liked: false };
  }

  await db
    .insert(articleLikesTable)
    .values({ userId, articleId })
    .onConflictDoNothing();
  return { liked: true };
}
