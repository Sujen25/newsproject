CREATE TABLE "article_likes" (
	"userId" varchar(255),
	"articleId" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "article_likes_pkey" PRIMARY KEY("userId","articleId")
);
--> statement-breakpoint
ALTER TABLE "comments" ADD COLUMN "userName" varchar(255) DEFAULT 'Anonymous' NOT NULL;--> statement-breakpoint
CREATE INDEX "article_likes_article_id_idx" ON "article_likes" ("articleId");--> statement-breakpoint
ALTER TABLE "article_likes" ADD CONSTRAINT "article_likes_articleId_articles_id_fkey" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE;