CREATE TABLE "customer_tradespeople" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"tradesperson_id" uuid NOT NULL,
	"role_label" text,
	"notes" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "customers" ADD COLUMN "trade_specialty" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "tradesperson_id" uuid;--> statement-breakpoint
ALTER TABLE "customer_tradespeople" ADD CONSTRAINT "customer_tradespeople_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_tradespeople" ADD CONSTRAINT "customer_tradespeople_tradesperson_id_customers_id_fk" FOREIGN KEY ("tradesperson_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_customer_tradesperson" ON "customer_tradespeople" USING btree ("customer_id","tradesperson_id");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_tradesperson_id_customers_id_fk" FOREIGN KEY ("tradesperson_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;