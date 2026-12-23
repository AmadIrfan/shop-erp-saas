CREATE TABLE "report_schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"is_enabled" boolean DEFAULT false NOT NULL,
	"frequency" text DEFAULT 'DAILY' NOT NULL,
	"send_time" text DEFAULT '21:00' NOT NULL,
	"channel" text DEFAULT 'WHATSAPP' NOT NULL,
	"recipient_phone" text,
	"recipient_email" text,
	"include_top_products" boolean DEFAULT true NOT NULL,
	"include_payment_breakdown" boolean DEFAULT true NOT NULL,
	"last_sent_at" timestamp,
	"last_status" text,
	"last_error" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
