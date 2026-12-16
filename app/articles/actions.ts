"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getPublishedArticleSlugById } from "@/data/articles";
import { addComment, deleteComment } from "@/data/comments";
import { toggleLike } from "@/data/likes";

const toggleLikeSchema = z.object({
  articleId: z.number().int().positive(),
});

const addCommentSchema = z.object({
  articleId: z.number().int().positive(),
  body: z.string().trim().min(1, "Comment cannot be empty").max(1000, "Comment is too long (max 1000 characters)"),
});

const deleteCommentSchema = z.object({
  commentId: z.number().int().positive(),
});

type ToggleLikeInput = z.infer<typeof toggleLikeSchema>;
type AddCommentInput = z.infer<typeof addCommentSchema>;
type DeleteCommentInput = z.infer<typeof deleteCommentSchema>;

function revalidateArticle(slug: string) {
  revalidatePath(`/articles/${slug}`);
  revalidatePath("/");
}

export async function toggleLikeAction(input: ToggleLikeInput) {
  const { userId } = await auth.protect();

  const parsed = toggleLikeSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: "Invalid input" };
  }

  const slug = await getPublishedArticleSlugById(parsed.data.articleId);
  if (!slug) {
    return { success: false as const, error: "Article not found" };
  }

  const { liked } = await toggleLike(userId, parsed.data.articleId);
  revalidateArticle(slug);
  return { success: true as const, liked };
}

export async function addCommentAction(input: AddCommentInput) {
  const { userId } = await auth.protect();

  const parsed = addCommentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const slug = await getPublishedArticleSlugById(parsed.data.articleId);
  if (!slug) {
    return { success: false as const, error: "Article not found" };
  }

  const user = await currentUser();
  const userName =
    user?.fullName ?? user?.username ?? user?.firstName ?? "Anonymous";

  await addComment(userId, userName, parsed.data.articleId, parsed.data.body);
  revalidateArticle(slug);
  return { success: true as const };
}

export async function deleteCommentAction(input: DeleteCommentInput) {
  const { userId } = await auth.protect();

  const parsed = deleteCommentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: "Invalid input" };
  }

  const deleted = await deleteComment(userId, parsed.data.commentId);
  if (deleted.length === 0) {
    return { success: false as const, error: "Comment not found" };
  }

  revalidatePath("/articles/[slug]", "page");
  revalidatePath("/");
  return { success: true as const };
}
