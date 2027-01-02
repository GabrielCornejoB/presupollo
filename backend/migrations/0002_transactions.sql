CREATE TABLE `payment_method` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	`version` integer DEFAULT 1 NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `payment_method_name_key_live` ON `payment_method` (`name_key`) WHERE "payment_method"."deleted_at" is null;--> statement-breakpoint
CREATE TABLE `transaction` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	`version` integer DEFAULT 1 NOT NULL,
	`date` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency` text NOT NULL,
	`category_id` text NOT NULL,
	`payment_method_id` text NOT NULL,
	`description` text,
	FOREIGN KEY (`category_id`) REFERENCES `category`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`payment_method_id`) REFERENCES `payment_method`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "transaction_amount_positive_integer" CHECK(typeof("transaction"."amount_minor") = 'integer' and "transaction"."amount_minor" > 0)
);
--> statement-breakpoint
CREATE INDEX `transaction_date_id_live` ON `transaction` (`date`,`id`) WHERE "transaction"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX `transaction_category_id_date_id_live` ON `transaction` (`category_id`,`date`,`id`) WHERE "transaction"."deleted_at" is null;