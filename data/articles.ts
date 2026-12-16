import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  articleLikesTable,
  articlesTable,
  categoriesTable,
  commentsTable,
} from "@/db/schema";

const publishedOnly = eq(articlesTable.status, "published");

export async function getPublishedArticles() {
  return db
    .select({
      id: articlesTable.id,
      title: articlesTable.title,
      slug: articlesTable.slug,
      summary: articlesTable.summary,
      publishedAt: articlesTable.publishedAt,
      categoryName: categoriesTable.name,
      categorySlug: categoriesTable.slug,
      likeCount: sql<number>`(select count(*)::int from ${articleLikesTable} where ${articleLikesTable.articleId} = ${articlesTable.id})`,
      commentCount: sql<number>`(select count(*)::int from ${commentsTable} where ${commentsTable.articleId} = ${articlesTable.id} and ${commentsTable.status} = 'approved')`,
    })
    .from(articlesTable)
    .innerJoin(categoriesTable, eq(articlesTable.categoryId, categoriesTable.id))
    .where(publishedOnly)
    .orderBy(desc(articlesTable.publishedAt));
}

export async function getPublishedArticleBySlug(slug: string) {
  const [article] = await db
    .select({
      id: articlesTable.id,
      title: articlesTable.title,
      slug: articlesTable.slug,
      summary: articlesTable.summary,
      content: articlesTable.content,
      publishedAt: articlesTable.publishedAt,
      categoryName: categoriesTable.name,
      categorySlug: categoriesTable.slug,
    })
    .from(articlesTable)
    .innerJoin(categoriesTable, eq(articlesTable.categoryId, categoriesTable.id))
    .where(and(eq(articlesTable.slug, slug), publishedOnly))
    .limit(1);
  return article ?? null;
}

export async function getPublishedArticleSlugById(articleId: number) {
  const [article] = await db
    .select({ slug: articlesTable.slug })
    .from(articlesTable)
    .where(and(eq(articlesTable.id, articleId), publishedOnly))
    .limit(1);
  return article?.slug ?? null;
}
