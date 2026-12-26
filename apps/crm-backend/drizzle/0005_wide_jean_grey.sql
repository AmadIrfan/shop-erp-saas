ALTER TABLE "order_payments" ADD COLUMN "customer_id" uuid;--> statement-breakpoint
ALTER TABLE "order_payments" ADD COLUMN "installment_number" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "order_payments" ADD COLUMN "balance_after" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "order_payments" ADD CONSTRAINT "order_payments_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;