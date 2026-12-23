ALTER TABLE "dashboard_tiles" ADD COLUMN "col_span" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "dashboard_tiles" ADD COLUMN "row_span" integer DEFAULT 1 NOT NULL;