CREATE TABLE "countries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"iso_code" text NOT NULL,
	"name" text NOT NULL,
	"phone_code" text NOT NULL,
	"default_currency_code" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "countries_iso_code_unique" UNIQUE("iso_code")
);
--> statement-breakpoint
CREATE TABLE "currencies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"symbol" text NOT NULL,
	"symbol_placement" text DEFAULT 'PREFIX' NOT NULL,
	"decimal_places" integer DEFAULT 2 NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"is_enabled" boolean DEFAULT true NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "currencies_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "currency_denominations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"currency_code" text NOT NULL,
	"value" numeric(12, 2) NOT NULL,
	"display_label" text NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "industry_templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"icon" text DEFAULT 'store' NOT NULL,
	"description" text NOT NULL,
	"starter_categories" jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "industry_templates_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "payment_methods" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"display_name" text NOT NULL,
	"icon" text DEFAULT 'payments' NOT NULL,
	"is_enabled" boolean DEFAULT true NOT NULL,
	"allows_change" boolean DEFAULT false NOT NULL,
	"requires_reference" boolean DEFAULT false NOT NULL,
	"requires_customer_reference" boolean DEFAULT false NOT NULL,
	"surcharge_percentage" numeric(5, 2) DEFAULT '0.00',
	"min_transaction_amount" numeric(12, 2) DEFAULT '0.00',
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "payment_methods_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "registers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"register_code" text NOT NULL,
	"name" text NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "registers_register_code_unique" UNIQUE("register_code")
);
--> statement-breakpoint
CREATE TABLE "store_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_name" text NOT NULL,
	"app_name" text DEFAULT 'Shop POS' NOT NULL,
	"app_icon" text DEFAULT 'storefront' NOT NULL,
	"branch_code" text DEFAULT 'MAIN-01' NOT NULL,
	"industry_type" text DEFAULT 'RETAIL' NOT NULL,
	"phone" text,
	"email" text,
	"address" text,
	"tax_reg_number" text,
	"currency_code" text DEFAULT 'USD' NOT NULL,
	"currency_symbol" text DEFAULT '$' NOT NULL,
	"symbol_placement" text DEFAULT 'PREFIX' NOT NULL,
	"decimal_places" integer DEFAULT 2 NOT NULL,
	"receipt_header" text,
	"receipt_footer" text,
	"invoice_number_format" text DEFAULT 'SERIAL' NOT NULL,
	"customer_uniqueness_rule" text DEFAULT 'PHONE_OR_CNIC' NOT NULL,
	"default_country_code" text DEFAULT 'PK' NOT NULL,
	"smtp_host" text,
	"smtp_port" integer DEFAULT 587,
	"smtp_user" text,
	"smtp_from" text,
	"sms_gateway_url" text,
	"default_print_format" text DEFAULT 'THERMAL_80MM' NOT NULL,
	"invoice_code_type" text DEFAULT 'QR_CODE' NOT NULL,
	"print_copies" integer DEFAULT 1 NOT NULL,
	"show_store_phone" boolean DEFAULT true NOT NULL,
	"show_tax_number" boolean DEFAULT true NOT NULL,
	"show_cashier_name" boolean DEFAULT true NOT NULL,
	"show_invoice_notes" boolean DEFAULT true NOT NULL,
	"auto_print_receipt" boolean DEFAULT false NOT NULL,
	"barcode_prefix" text,
	"barcode_suffix" text DEFAULT 'ENTER' NOT NULL,
	"thermal_printer_name" text,
	"thermal_paper_width" text DEFAULT '80mm' NOT NULL,
	"a4_printer_name" text,
	"is_initialized" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tax_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"rate" numeric(5, 2) DEFAULT '0.00' NOT NULL,
	"is_inclusive" boolean DEFAULT false NOT NULL,
	"is_default" boolean DEFAULT true NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"label" text NOT NULL,
	"provider" text DEFAULT 'GOOGLE_SMTP' NOT NULL,
	"email_address" text NOT NULL,
	"smtp_host" text DEFAULT 'smtp.gmail.com' NOT NULL,
	"smtp_port" integer DEFAULT 587 NOT NULL,
	"imap_host" text,
	"imap_port" integer DEFAULT 993,
	"env_password_key" text DEFAULT 'SMTP_PASS' NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"is_enabled" boolean DEFAULT true NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"action" text NOT NULL,
	"category" text DEFAULT 'SYSTEM' NOT NULL,
	"performed_by" text,
	"performed_by_id" uuid,
	"performed_by_name" text,
	"performed_by_role" text,
	"source" text DEFAULT 'MANUAL' NOT NULL,
	"details" text,
	"ip_address" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text,
	"pin_code" text,
	"role" text DEFAULT 'CASHIER' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by_id" uuid,
	"created_by_name" text,
	"created_by_role" text,
	"created_via" text DEFAULT 'MANUAL' NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" text,
	"updated_by_role" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"parent_id" uuid,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"icon" text DEFAULT 'category',
	"description" text,
	"color_badge" text DEFAULT '#4f46e5',
	"search_keywords" text[],
	"default_tax_rate" numeric(5, 2) DEFAULT '0',
	"default_markup_percent" numeric(5, 2) DEFAULT '20',
	"hs_code" text,
	"attribute_schema" jsonb,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"deleted_at" timestamp,
	"created_by_id" uuid,
	"created_by_name" text,
	"created_by_role" text,
	"created_via" text DEFAULT 'MANUAL' NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" text,
	"updated_by_role" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "product_images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"url" text NOT NULL,
	"alt" text,
	"is_primary" boolean DEFAULT false NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_measurements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"attribute" text NOT NULL,
	"value" text NOT NULL,
	"unit_code" text NOT NULL,
	"unit_symbol" text NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_specifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"dimension_length" numeric(8, 2),
	"dimension_width" numeric(8, 2),
	"dimension_thickness" numeric(8, 2),
	"dimension_unit" text DEFAULT 'FT',
	"dimension_label" text,
	"density_or_grade" text,
	"color_or_finish" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "product_specifications_product_id_unique" UNIQUE("product_id")
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"sku" text NOT NULL,
	"barcode" text,
	"description" text,
	"category_id" uuid,
	"subcategory_id" uuid,
	"primary_unit_id" uuid,
	"secondary_unit_id" uuid,
	"unit" text DEFAULT 'PCS' NOT NULL,
	"brand" text,
	"supplier_name" text,
	"price" numeric(10, 2) NOT NULL,
	"cost_price" numeric(10, 2),
	"tax_rate" numeric(5, 2) DEFAULT '0',
	"allow_loose_sale" boolean DEFAULT false NOT NULL,
	"pack_conversion_factor" numeric(10, 4),
	"loose_price" numeric(10, 2),
	"stock_quantity" integer DEFAULT 0 NOT NULL,
	"min_stock_threshold" integer DEFAULT 5 NOT NULL,
	"is_available" boolean DEFAULT true NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by_id" uuid,
	"created_by_name" text,
	"created_by_role" text,
	"created_via" text DEFAULT 'MANUAL' NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" text,
	"updated_by_role" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "products_sku_unique" UNIQUE("sku")
);
--> statement-breakpoint
CREATE TABLE "category_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category_id" uuid NOT NULL,
	"action_type" text NOT NULL,
	"field_name" text,
	"old_value" text,
	"new_value" text,
	"description" text,
	"performed_by_id" uuid,
	"performed_by_name" text DEFAULT 'Admin' NOT NULL,
	"performed_by_role" text,
	"source" text DEFAULT 'MANUAL' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"action_type" text NOT NULL,
	"field_name" text,
	"old_value" text,
	"new_value" text,
	"notes" text,
	"performed_by_id" uuid,
	"performed_by_name" text DEFAULT 'Admin' NOT NULL,
	"performed_by_role" text,
	"performed_by_email" text,
	"source" text DEFAULT 'MANUAL' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "message_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid,
	"order_id" uuid,
	"channel" text NOT NULL,
	"recipient" text NOT NULL,
	"subject" text,
	"message_body" text NOT NULL,
	"status" text DEFAULT 'SENT' NOT NULL,
	"external_id" text,
	"error_message" text,
	"sent_by_id" uuid,
	"sent_by_name" text DEFAULT 'Admin' NOT NULL,
	"sent_by_role" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "message_templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"category" text DEFAULT 'CUSTOM' NOT NULL,
	"channel" text DEFAULT 'ALL' NOT NULL,
	"subject" text,
	"body" text NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by_id" uuid,
	"created_by_name" text,
	"created_by_role" text,
	"created_via" text DEFAULT 'MANUAL' NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" text,
	"updated_by_role" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "message_templates_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "product_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"action_type" text NOT NULL,
	"field_name" text,
	"old_value" text,
	"new_value" text,
	"reason" text DEFAULT 'Manual update' NOT NULL,
	"notes" text,
	"performed_by_id" uuid,
	"performed_by_name" text NOT NULL,
	"performed_by_role" text,
	"performed_by_email" text,
	"source" text DEFAULT 'MANUAL' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_ledger" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"order_id" uuid,
	"transaction_type" text NOT NULL,
	"amount" numeric(12, 2) NOT NULL,
	"running_balance" numeric(12, 2) NOT NULL,
	"payment_method" text DEFAULT 'CASH',
	"notes" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"image_url" text,
	"email" text,
	"secondary_emails" jsonb DEFAULT '[]'::jsonb,
	"phone" text,
	"secondary_phones" jsonb DEFAULT '[]'::jsonb,
	"whatsapp_number" text,
	"cnic" text,
	"tax_number" text,
	"customer_type" text DEFAULT 'INDIVIDUAL' NOT NULL,
	"payment_terms" text DEFAULT 'DUE_ON_RECEIPT' NOT NULL,
	"address" text,
	"shipping_address" text,
	"tier" text DEFAULT 'Regular' NOT NULL,
	"loyalty_points" integer DEFAULT 0 NOT NULL,
	"credit_limit" numeric(12, 2) DEFAULT '0.00',
	"current_balance" numeric(12, 2) DEFAULT '0.00',
	"allow_credit" boolean DEFAULT false,
	"notes" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by_id" uuid,
	"created_by_name" text,
	"created_by_role" text,
	"created_via" text DEFAULT 'MANUAL' NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" text,
	"updated_by_role" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"product_id" uuid,
	"product_name" text NOT NULL,
	"quantity" numeric(10, 3) DEFAULT '1' NOT NULL,
	"unit_type" text DEFAULT 'PRIMARY' NOT NULL,
	"unit_symbol" text DEFAULT 'pcs' NOT NULL,
	"unit_price" numeric(10, 2) NOT NULL,
	"tax_amount" numeric(10, 2) DEFAULT '0.00' NOT NULL,
	"line_total" numeric(10, 2) NOT NULL,
	"is_collected" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"payment_method_code" text NOT NULL,
	"amount" numeric(10, 2) NOT NULL,
	"reference" text,
	"collected_by_name" text,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_number" text NOT NULL,
	"customer_id" uuid,
	"cashier_id" uuid,
	"cashier_name" text,
	"register_id" uuid,
	"store_location_id" uuid,
	"subtotal" numeric(10, 2) NOT NULL,
	"tax" numeric(10, 2) DEFAULT '0.00' NOT NULL,
	"discount" numeric(10, 2) DEFAULT '0.00' NOT NULL,
	"total" numeric(10, 2) NOT NULL,
	"paid_amount" numeric(10, 2) DEFAULT '0.00' NOT NULL,
	"balance_due" numeric(10, 2) DEFAULT '0.00' NOT NULL,
	"amount_tendered" numeric(10, 2) DEFAULT '0.00' NOT NULL,
	"change_given" numeric(10, 2) DEFAULT '0.00' NOT NULL,
	"status" text DEFAULT 'COMPLETED' NOT NULL,
	"payment_status" text DEFAULT 'PAID' NOT NULL,
	"fulfillment_status" text DEFAULT 'TO_COLLECT' NOT NULL,
	"collected_by_name" text,
	"collected_at" timestamp,
	"delivered_at" timestamp,
	"payment_method" text DEFAULT 'CASH' NOT NULL,
	"draft_title" text,
	"notes" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by_id" uuid,
	"created_by_name" text,
	"created_by_role" text,
	"created_via" text DEFAULT 'MANUAL' NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" text,
	"updated_by_role" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "orders_order_number_unique" UNIQUE("order_number")
);
--> statement-breakpoint
CREATE TABLE "product_location_stock" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"location_id" uuid NOT NULL,
	"quantity" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stock_locations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"type" text DEFAULT 'FRONT_DISPLAY' NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"description" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by_id" uuid,
	"created_by_name" text,
	"created_by_role" text,
	"created_via" text DEFAULT 'MANUAL' NOT NULL,
	"updated_by_id" uuid,
	"updated_by_name" text,
	"updated_by_role" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "keyboard_shortcuts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid,
	"action_code" text NOT NULL,
	"action_name" text NOT NULL,
	"key_combination" text NOT NULL,
	"category" text DEFAULT 'BILLING' NOT NULL,
	"is_enabled" boolean DEFAULT true NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "backup_configurations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid,
	"backup_destination" text DEFAULT 'LOCAL_DISK' NOT NULL,
	"destination_path" text DEFAULT './backups' NOT NULL,
	"frequency" text DEFAULT 'DAILY' NOT NULL,
	"backup_time" text DEFAULT '22:00' NOT NULL,
	"retention_days" integer DEFAULT 30 NOT NULL,
	"include_ledgers" boolean DEFAULT true NOT NULL,
	"include_sales_history" boolean DEFAULT true NOT NULL,
	"is_auto_backup_enabled" boolean DEFAULT true NOT NULL,
	"cloud_provider" text DEFAULT 'LOCAL_ONLY' NOT NULL,
	"supabase_url" text,
	"supabase_bucket" text DEFAULT 'shop-backups' NOT NULL,
	"cloud_account_email" text,
	"cloud_user_id" text,
	"backup_mode" text DEFAULT 'INCREMENTAL' NOT NULL,
	"encryption_enabled" boolean DEFAULT true NOT NULL,
	"last_backup_at" timestamp,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "backup_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid,
	"file_name" text NOT NULL,
	"snapshot_type" text DEFAULT 'INCREMENTAL' NOT NULL,
	"is_encrypted" boolean DEFAULT true NOT NULL,
	"destination" text DEFAULT 'LOCAL' NOT NULL,
	"cloud_path" text,
	"file_size_bytes" integer DEFAULT 0 NOT NULL,
	"changed_records_count" integer DEFAULT 0 NOT NULL,
	"since_timestamp" timestamp,
	"record_summary" jsonb DEFAULT '{}'::jsonb,
	"status" text DEFAULT 'SUCCESS' NOT NULL,
	"error_message" text,
	"triggered_by_name" text DEFAULT 'System' NOT NULL,
	"triggered_by_role" text DEFAULT 'SYSTEM' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "setup_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"draft_key" text DEFAULT 'default_setup_draft' NOT NULL,
	"current_step" integer DEFAULT 1 NOT NULL,
	"gateway_mode" text DEFAULT 'fresh' NOT NULL,
	"form_data" jsonb NOT NULL,
	"completed_steps" jsonb DEFAULT '[]' NOT NULL,
	"is_completed" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"last_saved_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "setup_steps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"step_number" integer NOT NULL,
	"step_code" text NOT NULL,
	"title" text NOT NULL,
	"subtitle" text NOT NULL,
	"icon" text DEFAULT 'settings' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_required" boolean DEFAULT true NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "setup_steps_step_number_unique" UNIQUE("step_number"),
	CONSTRAINT "setup_steps_step_code_unique" UNIQUE("step_code")
);
--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"preference_key" text DEFAULT 'dashboard_tiles' NOT NULL,
	"pinned_tile_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "units_of_measure" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"symbol" text NOT NULL,
	"allow_decimal" boolean DEFAULT false NOT NULL,
	"base_unit_code" text,
	"conversion_factor" numeric(10, 4) DEFAULT '1.0000',
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "units_of_measure_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "category_relationships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"parent_id" uuid NOT NULL,
	"child_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dashboard_tiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tile_code" text NOT NULL,
	"title" text NOT NULL,
	"subtitle" text,
	"icon" text DEFAULT 'dashboard' NOT NULL,
	"color" text DEFAULT 'blue' NOT NULL,
	"size" text DEFAULT 'standard' NOT NULL,
	"route" text NOT NULL,
	"metric_key" text,
	"badge_type" text DEFAULT 'none' NOT NULL,
	"hotkey" text,
	"required_role" text DEFAULT 'CASHIER' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_system" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "dashboard_tiles_tile_code_unique" UNIQUE("tile_code")
);
--> statement-breakpoint
CREATE TABLE "audit_reasons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"category" text DEFAULT 'PRICE' NOT NULL,
	"requires_note" boolean DEFAULT false NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "audit_reasons_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "system_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"level" text DEFAULT 'INFO' NOT NULL,
	"source" text DEFAULT 'BACKEND' NOT NULL,
	"action" text NOT NULL,
	"message" text NOT NULL,
	"http_method" text,
	"route_path" text,
	"status_code" integer,
	"duration_ms" integer,
	"error_code" text,
	"stack_trace" text,
	"metadata" jsonb,
	"actor_id" text,
	"actor_name" text,
	"actor_role" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "currency_denominations" ADD CONSTRAINT "currency_denominations_currency_code_currencies_code_fk" FOREIGN KEY ("currency_code") REFERENCES "public"."currencies"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_parent_id_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_images" ADD CONSTRAINT "product_images_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_measurements" ADD CONSTRAINT "product_measurements_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_specifications" ADD CONSTRAINT "product_specifications_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_subcategory_id_categories_id_fk" FOREIGN KEY ("subcategory_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_primary_unit_id_units_of_measure_id_fk" FOREIGN KEY ("primary_unit_id") REFERENCES "public"."units_of_measure"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_secondary_unit_id_units_of_measure_id_fk" FOREIGN KEY ("secondary_unit_id") REFERENCES "public"."units_of_measure"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category_activities" ADD CONSTRAINT "category_activities_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category_activities" ADD CONSTRAINT "category_activities_performed_by_id_users_id_fk" FOREIGN KEY ("performed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_activities" ADD CONSTRAINT "customer_activities_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_activities" ADD CONSTRAINT "customer_activities_performed_by_id_users_id_fk" FOREIGN KEY ("performed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "message_logs" ADD CONSTRAINT "message_logs_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "message_logs" ADD CONSTRAINT "message_logs_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "message_logs" ADD CONSTRAINT "message_logs_sent_by_id_users_id_fk" FOREIGN KEY ("sent_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_activities" ADD CONSTRAINT "product_activities_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_activities" ADD CONSTRAINT "product_activities_performed_by_id_users_id_fk" FOREIGN KEY ("performed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_ledger" ADD CONSTRAINT "customer_ledger_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_ledger" ADD CONSTRAINT "customer_ledger_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_payments" ADD CONSTRAINT "order_payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_cashier_id_users_id_fk" FOREIGN KEY ("cashier_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_register_id_registers_id_fk" FOREIGN KEY ("register_id") REFERENCES "public"."registers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_store_location_id_stock_locations_id_fk" FOREIGN KEY ("store_location_id") REFERENCES "public"."stock_locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_location_stock" ADD CONSTRAINT "product_location_stock_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_location_stock" ADD CONSTRAINT "product_location_stock_location_id_stock_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."stock_locations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_locations" ADD CONSTRAINT "stock_locations_store_id_store_settings_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."store_settings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "keyboard_shortcuts" ADD CONSTRAINT "keyboard_shortcuts_store_id_store_settings_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."store_settings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "backup_configurations" ADD CONSTRAINT "backup_configurations_store_id_store_settings_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."store_settings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "backup_snapshots" ADD CONSTRAINT "backup_snapshots_store_id_store_settings_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."store_settings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category_relationships" ADD CONSTRAINT "category_relationships_parent_id_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category_relationships" ADD CONSTRAINT "category_relationships_child_id_categories_id_fk" FOREIGN KEY ("child_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_audit_logs_action_created" ON "audit_logs" USING btree ("action","created_at");--> statement-breakpoint
CREATE INDEX "idx_product_images_product" ON "product_images" USING btree ("product_id","display_order");--> statement-breakpoint
CREATE INDEX "idx_product_measurements_product" ON "product_measurements" USING btree ("product_id","display_order");--> statement-breakpoint
CREATE INDEX "idx_category_activities_cat_created" ON "category_activities" USING btree ("category_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_category_activities_action" ON "category_activities" USING btree ("action_type");--> statement-breakpoint
CREATE INDEX "idx_customer_activities_cust_created" ON "customer_activities" USING btree ("customer_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_customer_activities_action" ON "customer_activities" USING btree ("action_type");--> statement-breakpoint
CREATE INDEX "idx_message_logs_customer_created" ON "message_logs" USING btree ("customer_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_message_logs_channel" ON "message_logs" USING btree ("channel");--> statement-breakpoint
CREATE INDEX "idx_message_templates_cat_chan" ON "message_templates" USING btree ("category","channel");--> statement-breakpoint
CREATE INDEX "idx_product_activities_product_created" ON "product_activities" USING btree ("product_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_product_activities_action" ON "product_activities" USING btree ("action_type");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_product_location_unique" ON "product_location_stock" USING btree ("product_id","location_id");--> statement-breakpoint
CREATE INDEX "idx_stock_locations_store_default" ON "stock_locations" USING btree ("store_id","is_default");--> statement-breakpoint
CREATE INDEX "idx_keyboard_shortcuts_store_action" ON "keyboard_shortcuts" USING btree ("store_id","action_code");--> statement-breakpoint
CREATE INDEX "idx_backup_config_store" ON "backup_configurations" USING btree ("store_id");--> statement-breakpoint
CREATE INDEX "idx_backup_snapshots_store_created" ON "backup_snapshots" USING btree ("store_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_setup_progress_key" ON "setup_progress" USING btree ("draft_key","is_completed");--> statement-breakpoint
CREATE INDEX "idx_setup_steps_number" ON "setup_steps" USING btree ("step_number");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_user_preferences_key_user" ON "user_preferences" USING btree ("user_id","preference_key");--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_category_parent_child" ON "category_relationships" USING btree ("parent_id","child_id");--> statement-breakpoint
CREATE INDEX "idx_cat_rel_parent" ON "category_relationships" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "idx_cat_rel_child" ON "category_relationships" USING btree ("child_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uniq_product_category" ON "product_categories" USING btree ("product_id","category_id");--> statement-breakpoint
CREATE INDEX "idx_prod_cat_product" ON "product_categories" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "idx_prod_cat_category" ON "product_categories" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "idx_dashboard_tiles_order" ON "dashboard_tiles" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "idx_dashboard_tiles_active" ON "dashboard_tiles" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "idx_audit_reasons_cat_active" ON "audit_reasons" USING btree ("category","is_active");--> statement-breakpoint
CREATE INDEX "idx_audit_reasons_order" ON "audit_reasons" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "idx_system_logs_created_at" ON "system_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_system_logs_level" ON "system_logs" USING btree ("level");--> statement-breakpoint
CREATE INDEX "idx_system_logs_source" ON "system_logs" USING btree ("source");