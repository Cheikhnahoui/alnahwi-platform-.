ALTER TABLE "content_items" ADD COLUMN "transcript" text;--> statement-breakpoint
ALTER TABLE "content_items" ADD COLUMN "transcript_reviewed" boolean DEFAULT false NOT NULL;