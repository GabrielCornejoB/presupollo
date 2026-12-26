CREATE TABLE `category_group` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	`version` integer DEFAULT 1 NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL,
	`color` text NOT NULL,
	`is_system` integer DEFAULT false NOT NULL,
	CONSTRAINT "category_group_system_not_deleted" CHECK("category_group"."is_system" = 0 or "category_group"."deleted_at" is null)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `category_group_name_key_live` ON `category_group` (`name_key`) WHERE "category_group"."deleted_at" is null;--> statement-breakpoint
CREATE TABLE `category` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	`version` integer DEFAULT 1 NOT NULL,
	`group_id` text NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL,
	`icon` text NOT NULL,
	`is_system` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`group_id`) REFERENCES `category_group`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "category_system_not_deleted" CHECK("category"."is_system" = 0 or "category"."deleted_at" is null)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `category_name_key_live` ON `category` (`name_key`) WHERE "category"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX `category_group_id` ON `category` (`group_id`);