import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

// Users are managed by Clerk; user columns store the Clerk userId.

export const articleStatusEnum = pgEnum("article_status", [
  "draft",
  "published",
  "archived",
]);

export const commentStatusEnum = pgEnum("comment_status", [
  "pending",
  "approved",
  "rejected",
]);

export const categoriesTable = pgTable("categories", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 100 }).notNull().unique(),
  slug: varchar({ length: 120 }).notNull().unique(),
  description: text(),
  createdAt: timestamp().notNull().defaultNow(),
});

export const articlesTable = pgTable(
  "articles",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    title: varchar({ length: 255 }).notNull(),
    slug: varchar({ length: 280 }).notNull().unique(),
    summary: text(),
    content: text().notNull(),
    coverImageUrl: text(),
    status: articleStatusEnum().notNull().default("draft"),
    isFeatured: boolean().notNull().default(false),
    authorId: varchar({ length: 255 }).notNull(),
    categoryId: integer()
      .notNull()
      .references(() => categoriesTable.id, { onDelete: "restrict" }),
    publishedAt: timestamp(),
    createdAt: timestamp().notNull().defaultNow(),
    updatedAt: timestamp()
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("articles_status_published_at_idx").on(t.status, t.publishedAt),
    index("articles_category_id_idx").on(t.categoryId),
    index("articles_author_id_idx").on(t.authorId),
  ],
);

export const tagsTable = pgTable("tags", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 50 }).notNull().unique(),
  slug: varchar({ length: 60 }).notNull().unique(),
});

export const articleTagsTable = pgTable(
  "article_tags",
  {
    articleId: integer()
      .notNull()
      .references(() => articlesTable.id, { onDelete: "cascade" }),
    tagId: integer()
      .notNull()
      .references(() => tagsTable.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.articleId, t.tagId] }),
    index("article_tags_tag_id_idx").on(t.tagId),
  ],
);

export const mediaTable = pgTable(
  "media",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    articleId: integer().references(() => articlesTable.id, {
      onDelete: "cascade",
    }),
    url: text().notNull(),
    altText: varchar({ length: 255 }),
    caption: text(),
    uploadedBy: varchar({ length: 255 }).notNull(),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [index("media_article_id_idx").on(t.articleId)],
);

export const commentsTable = pgTable(
  "comments",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    articleId: integer()
      .notNull()
      .references(() => articlesTable.id, { onDelete: "cascade" }),
    userId: varchar({ length: 255 }).notNull(),
    userName: varchar({ length: 255 }).notNull().default("Anonymous"),
    parentId: integer().references((): AnyPgColumn => commentsTable.id, {
      onDelete: "cascade",
    }),
    body: text().notNull(),
    status: commentStatusEnum().notNull().default("pending"),
    createdAt: timestamp().notNull().defaultNow(),
    updatedAt: timestamp()
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("comments_article_id_idx").on(t.articleId),
    index("comments_user_id_idx").on(t.userId),
  ],
);

export const articleLikesTable = pgTable(
  "article_likes",
  {
    userId: varchar({ length: 255 }).notNull(),
    articleId: integer()
      .notNull()
      .references(() => articlesTable.id, { onDelete: "cascade" }),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.articleId] }),
    index("article_likes_article_id_idx").on(t.articleId),
  ],
);

export const bookmarksTable = pgTable(
  "bookmarks",
  {
    userId: varchar({ length: 255 }).notNull(),
    articleId: integer()
      .notNull()
      .references(() => articlesTable.id, { onDelete: "cascade" }),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.articleId] })],
);

export const articleViewsTable = pgTable(
  "article_views",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    articleId: integer()
      .notNull()
      .references(() => articlesTable.id, { onDelete: "cascade" }),
    userId: varchar({ length: 255 }),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [index("article_views_article_id_idx").on(t.articleId)],
);
