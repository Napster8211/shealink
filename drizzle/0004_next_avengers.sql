CREATE TABLE `processing_event_evidence` (
	`id` int AUTO_INCREMENT NOT NULL,
	`processingEventId` int NOT NULL,
	`stage` enum('processing','finished_product','packaging') NOT NULL,
	`storagePath` varchar(255) NOT NULL,
	`mimeType` varchar(100) NOT NULL,
	`byteSize` int NOT NULL,
	`uploadStatus` enum('queued','uploading','uploaded','failed','archived') NOT NULL DEFAULT 'queued',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `processing_event_evidence_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `review_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`batchId` int,
	`productLotId` int,
	`reviewerId` int NOT NULL,
	`outcome` enum('approved','changes_requested','rejected') NOT NULL,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `review_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sale_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`clientRequestId` varchar(80) NOT NULL,
	`saleId` int,
	`status` enum('processing','completed','failed') NOT NULL DEFAULT 'processing',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sale_requests_id` PRIMARY KEY(`id`),
	CONSTRAINT `sale_request_org_client_unique` UNIQUE(`organisationId`,`clientRequestId`)
);
--> statement-breakpoint
ALTER TABLE `batch_evidence` ADD `processingEventId` int;--> statement-breakpoint
ALTER TABLE `processing_event_evidence` ADD CONSTRAINT `processing_event_evidence_processingEventId_processing_events_id_fk` FOREIGN KEY (`processingEventId`) REFERENCES `processing_events`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `review_records` ADD CONSTRAINT `review_records_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `review_records` ADD CONSTRAINT `review_records_batchId_batches_id_fk` FOREIGN KEY (`batchId`) REFERENCES `batches`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `review_records` ADD CONSTRAINT `review_records_productLotId_product_lots_id_fk` FOREIGN KEY (`productLotId`) REFERENCES `product_lots`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `review_records` ADD CONSTRAINT `review_records_reviewerId_users_id_fk` FOREIGN KEY (`reviewerId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sale_requests` ADD CONSTRAINT `sale_requests_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sale_requests` ADD CONSTRAINT `sale_requests_saleId_sales_id_fk` FOREIGN KEY (`saleId`) REFERENCES `sales`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `batch_evidence` ADD CONSTRAINT `batch_evidence_processingEventId_processing_events_id_fk` FOREIGN KEY (`processingEventId`) REFERENCES `processing_events`(`id`) ON DELETE no action ON UPDATE no action;