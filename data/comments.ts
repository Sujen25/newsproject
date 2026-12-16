import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { commentsTable } from "@/db/schema";

export async function getApprovedComments(articleId: number) {
  return db
    .select({
      id: commentsTable.id,
      userId: commentsTable.userId,
      userName: commentsTable.userName,
      body: commentsTable.body,
      createdAt: commentsTable.createdAt,
    })
    .from(commentsTable)
    .where(
      and(
        eq(commentsTable.articleId, articleId),
        eq(commentsTable.status, "approved"),
      ),
    )
    .orderBy(desc(commentsTable.createdAt));
}

export async function addComment(
  userId: string,
  userName: string,
  articleId: number,
  body: string,
) {
  const [comment] = await db
    .insert(commentsTable)
    .values({ userId, userName, articleId, body, status: "approved" })
    .returning({ id: commentsTable.id });
  return comment;
}

export async function deleteComment(userId: string, commentId: number) {
  return db
    .delete(commentsTable)
    .where(and(eq(commentsTable.id, commentId), eq(commentsTable.userId, userId)))
    .returning({ id: commentsTable.id });
}
