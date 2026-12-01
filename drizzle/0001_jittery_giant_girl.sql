CREATE TABLE `batch_evidence` (
	`id` int AUTO_INCREMENT NOT NULL,
	`batchId` int NOT NULL,
	`stage` enum('processing','finished_product','packaging') NOT NULL,
	`mediaType` enum('photo','video') NOT NULL,
	`storagePath` varchar(255) NOT NULL,
	`originalFilename` varchar(255),
	`uploadStatus` enum('queued','uploading','uploaded','failed') NOT NULL DEFAULT 'queued',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `batch_evidence_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `batch_verification` (
	`id` int AUTO_INCREMENT NOT NULL,
	`batchId` int NOT NULL,
	`verificationStatus` enum('Self-reported','Evidence attached','Reviewed','Externally verified') NOT NULL DEFAULT 'Self-reported',
	`reviewedBy` int,
	`claimReviewed` varchar(255),
	`reviewNotes` text,
	`reviewedAt` timestamp,
	CONSTRAINT `batch_verification_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `batches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`batchReference` varchar(40) NOT NULL,
	`supplierId` int NOT NULL,
	`productName` varchar(180) NOT NULL,
	`productType` varchar(80),
	`description` text,
	`originRegion` varchar(80),
	`originDistrict` varchar(80),
	`originCommunity` varchar(100),
	`productionDate` varchar(20),
	`processingDate` varchar(20),
	`processingMethod` varchar(120),
	`quantity` decimal(12,2),
	`unit` varchar(20),
	`price` decimal(12,2),
	`currency` varchar(8),
	`availability` varchar(40),
	`publicationStatus` enum('Draft','Pending Sync','Published','Available','Sold Out','Archived') NOT NULL DEFAULT 'Draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `batches_id` PRIMARY KEY(`id`),
	CONSTRAINT `batches_batchReference_unique` UNIQUE(`batchReference`)
);
--> statement-breakpoint
CREATE TABLE `buyer_enquiries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`batchId` int NOT NULL,
	`buyerName` varchar(140) NOT NULL,
	`company` varchar(160),
	`email` varchar(320),
	`phone` varchar(32),
	`quantityRequested` decimal(12,2),
	`message` text,
	`status` enum('New','In progress','Replied','Closed') NOT NULL DEFAULT 'New',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `buyer_enquiries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `supplier_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`supplierId` int NOT NULL,
	`documentType` varchar(80),
	`storagePath` varchar(255) NOT NULL,
	`visibility` enum('private') NOT NULL DEFAULT 'private',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `supplier_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `supplier_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`businessName` varchar(180) NOT NULL,
	`supplierType` varchar(80),
	`region` varchar(80),
	`district` varchar(80),
	`community` varchar(100),
	`publicContactPreferences` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `supplier_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sync_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`localRecordId` varchar(80) NOT NULL,
	`recordType` varchar(50) NOT NULL,
	`syncStatus` enum('Pending Sync','Syncing','Synced','Sync Failed') NOT NULL,
	`errorMessage` text,
	`lastAttemptAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sync_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(32);--> statement-breakpoint
ALTER TABLE `users` ADD `preferredLanguage` varchar(32) DEFAULT 'English';--> statement-breakpoint
CREATE INDEX `batch_supplier_idx` ON `batches` (`supplierId`);--> statement-breakpoint
CREATE INDEX `batch_status_idx` ON `batches` (`publicationStatus`);--> statement-breakpoint
CREATE INDEX `supplier_user_idx` ON `supplier_profiles` (`userId`);