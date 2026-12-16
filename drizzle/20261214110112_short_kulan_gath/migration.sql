CREATE TYPE "article_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "comment_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TABLE "article_tags" (
	"articleId" integer,
	"tagId" integer,
	CONSTRAINT "article_tags_pkey" PRIMARY KEY("articleId","tagId")
);
--> statement-breakpoint
CREATE TABLE "article_views" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "article_views_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"articleId" integer NOT NULL,
	"userId" varchar(255),
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "articles" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "articles_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" varchar(255) NOT NULL,
	"slug" varchar(280) NOT NULL UNIQUE,
	"summary" text,
	"content" text NOT NULL,
	"coverImageUrl" text,
	"status" "article_status" DEFAULT 'draft'::"article_status" NOT NULL,
	"isFeatured" boolean DEFAULT false NOT NULL,
	"authorId" varchar(255) NOT NULL,
	"categoryId" integer NOT NULL,
	"publishedAt" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bookmarks" (
	"userId" varchar(255),
	"articleId" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "bookmarks_pkey" PRIMARY KEY("userId","articleId")
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "categories_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar(100) NOT NULL UNIQUE,
	"slug" varchar(120) NOT NULL UNIQUE,
	"description" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "comments" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "comments_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"articleId" integer NOT NULL,
	"userId" varchar(255) NOT NULL,
	"parentId" integer,
	"body" text NOT NULL,
	"status" "comment_status" DEFAULT 'pending'::"comment_status" NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "media_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"articleId" integer,
	"url" text NOT NULL,
	"altText" varchar(255),
	"caption" text,
	"uploadedBy" varchar(255) NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tags_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar(50) NOT NULL UNIQUE,
	"slug" varchar(60) NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE INDEX "article_tags_tag_id_idx" ON "article_tags" ("tagId");--> statement-breakpoint
CREATE INDEX "article_views_article_id_idx" ON "article_views" ("articleId");--> statement-breakpoint
CREATE INDEX "articles_status_published_at_idx" ON "articles" ("status","publishedAt");--> statement-breakpoint
CREATE INDEX "articles_category_id_idx" ON "articles" ("categoryId");--> statement-breakpoint
CREATE INDEX "articles_author_id_idx" ON "articles" ("authorId");--> statement-breakpoint
CREATE INDEX "comments_article_id_idx" ON "comments" ("articleId");--> statement-breakpoint
CREATE INDEX "comments_user_id_idx" ON "comments" ("userId");--> statement-breakpoint
CREATE INDEX "media_article_id_idx" ON "media" ("articleId");--> statement-breakpoint
ALTER TABLE "article_tags" ADD CONSTRAINT "article_tags_articleId_articles_id_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "article_tags" ADD CONSTRAINT "article_tags_tagId_tags_id_fkey" FOREIGN KEY ("tagId") REFERENCES "tags"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "article_views" ADD CONSTRAINT "article_views_articleId_articles_id_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_categoryId_categories_id_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_articleId_articles_id_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_articleId_articles_id_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_parentId_comments_id_fkey" FOREIGN KEY ("parentId") REFERENCES "comments"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_articleId_articles_id_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE;