CREATE TABLE `scores` (
  `username` text COLLATE NOCASE PRIMARY KEY NOT NULL,
  `owner` text NOT NULL,
  `distance` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `scores_rank` ON `scores` (`distance` DESC, `updated_at`, `username`);
