CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int,
	`userId` int,
	`action` varchar(120) NOT NULL,
	`entityType` varchar(80) NOT NULL,
	`entityId` varchar(80),
	`metadata` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `batch_contributions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`warehouseBatchId` int NOT NULL,
	`collectionRecordId` int NOT NULL,
	`quantity` decimal(12,3) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `batch_contributions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collection_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`collectorId` int NOT NULL,
	`locationId` int,
	`fieldAgentId` int,
	`clientRecordId` varchar(80),
	`collectionDate` timestamp NOT NULL,
	`quantity` decimal(12,3) NOT NULL,
	`unit` varchar(20) NOT NULL DEFAULT 'kg',
	`qualityNote` text,
	`status` enum('draft','confirmed','reconciled','cancelled') NOT NULL DEFAULT 'confirmed',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `collection_records_id` PRIMARY KEY(`id`),
	CONSTRAINT `collection_client_record_unique` UNIQUE(`organisationId`,`clientRecordId`)
);
--> statement-breakpoint
CREATE TABLE `collector_groups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`name` varchar(160) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `collector_groups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collectors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`groupId` int,
	`collectorCode` varchar(40) NOT NULL,
	`fullName` varchar(180) NOT NULL,
	`phone` varchar(32),
	`community` varchar(120),
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `collectors_id` PRIMARY KEY(`id`),
	CONSTRAINT `collector_org_code_unique` UNIQUE(`organisationId`,`collectorCode`)
);
--> statement-breakpoint
CREATE TABLE `customers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`name` varchar(180) NOT NULL,
	`email` varchar(320),
	`phone` varchar(32),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `customers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`category` varchar(100) NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'GHS',
	`note` text,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `expenses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fx_rates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`baseCurrency` varchar(3) NOT NULL,
	`quoteCurrency` varchar(3) NOT NULL,
	`rate` decimal(18,8) NOT NULL,
	`source` varchar(120) NOT NULL,
	`observedAt` timestamp NOT NULL,
	`staleAfterMinutes` int NOT NULL DEFAULT 1440,
	CONSTRAINT `fx_rates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `inventory_balances` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`productId` int NOT NULL,
	`quantity` decimal(12,2) NOT NULL DEFAULT '0',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `inventory_balances_id` PRIMARY KEY(`id`),
	CONSTRAINT `inventory_org_product_unique` UNIQUE(`organisationId`,`productId`)
);
--> statement-breakpoint
CREATE TABLE `organisation_invitations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`email` varchar(320) NOT NULL,
	`role` varchar(40) NOT NULL,
	`tokenHash` varchar(128) NOT NULL,
	`status` enum('pending','accepted','expired','revoked') NOT NULL DEFAULT 'pending',
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `organisation_invitations_id` PRIMARY KEY(`id`),
	CONSTRAINT `organisation_invitations_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `organisation_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('Owner','Administrator','Field Agent','Warehouse Officer','Processing Officer','Sales Officer','Inventory Officer','Reviewer') NOT NULL,
	`status` enum('active','suspended','invited') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `organisation_members_id` PRIMARY KEY(`id`),
	CONSTRAINT `organisation_member_unique` UNIQUE(`organisationId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `organisations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(180) NOT NULL,
	`slug` varchar(120) NOT NULL,
	`status` enum('active','suspended','pending') NOT NULL DEFAULT 'active',
	`country` varchar(80) NOT NULL DEFAULT 'Ghana',
	`region` varchar(100),
	`district` varchar(100),
	`community` varchar(120),
	`defaultCurrency` varchar(3) NOT NULL DEFAULT 'GHS',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organisations_id` PRIMARY KEY(`id`),
	CONSTRAINT `organisation_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`reference` varchar(120) NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`currency` varchar(3) NOT NULL,
	`status` enum('initialized','verified','failed','refunded') NOT NULL DEFAULT 'initialized',
	`providerPayload` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `payments_reference_unique` UNIQUE(`reference`)
);
--> statement-breakpoint
CREATE TABLE `processing_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`eventReference` varchar(48) NOT NULL,
	`processType` varchar(120) NOT NULL,
	`responsibleOfficerId` int NOT NULL,
	`inputQuantity` decimal(12,3) NOT NULL,
	`outputQuantity` decimal(12,3) NOT NULL,
	`reconciliationStatus` enum('matched','difference_flagged','reviewed') NOT NULL DEFAULT 'matched',
	`notes` text,
	`processedAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `processing_events_id` PRIMARY KEY(`id`),
	CONSTRAINT `processing_event_org_reference_unique` UNIQUE(`organisationId`,`eventReference`)
);
--> statement-breakpoint
CREATE TABLE `processing_inputs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`processingEventId` int NOT NULL,
	`warehouseBatchId` int NOT NULL,
	`quantity` decimal(12,3) NOT NULL,
	CONSTRAINT `processing_inputs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `processing_outputs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`processingEventId` int NOT NULL,
	`productLotId` int NOT NULL,
	`quantity` decimal(12,3) NOT NULL,
	CONSTRAINT `processing_outputs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `product_lots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`processingEventId` int NOT NULL,
	`lotReference` varchar(48) NOT NULL,
	`productName` varchar(180) NOT NULL,
	`quantity` decimal(12,3) NOT NULL,
	`unit` varchar(20) NOT NULL DEFAULT 'kg',
	`publicStatus` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `product_lots_id` PRIMARY KEY(`id`),
	CONSTRAINT `product_lot_org_reference_unique` UNIQUE(`organisationId`,`lotReference`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`productLotId` int,
	`sku` varchar(64) NOT NULL,
	`name` varchar(180) NOT NULL,
	`sellingPrice` decimal(12,2) NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'GHS',
	`reorderLevel` decimal(12,2) NOT NULL DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `products_id` PRIMARY KEY(`id`),
	CONSTRAINT `product_org_sku_unique` UNIQUE(`organisationId`,`sku`)
);
--> statement-breakpoint
CREATE TABLE `sale_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`saleId` int NOT NULL,
	`productId` int NOT NULL,
	`quantity` decimal(12,2) NOT NULL,
	`unitPrice` decimal(12,2) NOT NULL,
	CONSTRAINT `sale_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sales` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`customerId` int,
	`total` decimal(12,2) NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'GHS',
	`status` enum('completed','cancelled','failed') NOT NULL DEFAULT 'completed',
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sales_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sourcing_locations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`name` varchar(160) NOT NULL,
	`region` varchar(100),
	`district` varchar(100),
	`community` varchar(120),
	`latitude` decimal(10,7),
	`longitude` decimal(10,7),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sourcing_locations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stock_movements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`productId` int NOT NULL,
	`movementType` enum('in','out','adjustment','transfer') NOT NULL,
	`quantity` decimal(12,2) NOT NULL,
	`reference` varchar(100),
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stock_movements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`provider` varchar(40) NOT NULL DEFAULT 'paystack',
	`status` enum('pending','active','expired','cancelled') NOT NULL DEFAULT 'pending',
	`reference` varchar(120) NOT NULL,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `subscriptions_reference_unique` UNIQUE(`reference`)
);
--> statement-breakpoint
CREATE TABLE `warehouse_batches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organisationId` int NOT NULL,
	`batchReference` varchar(48) NOT NULL,
	`name` varchar(180) NOT NULL,
	`materialType` varchar(100) NOT NULL,
	`quantity` decimal(12,3) NOT NULL,
	`unit` varchar(20) NOT NULL DEFAULT 'kg',
	`status` enum('draft','available','consumed','closed','pending_review') NOT NULL DEFAULT 'draft',
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `warehouse_batches_id` PRIMARY KEY(`id`),
	CONSTRAINT `warehouse_batch_org_reference_unique` UNIQUE(`organisationId`,`batchReference`)
);
--> statement-breakpoint
ALTER TABLE `batch_evidence` MODIFY COLUMN `uploadStatus` enum('queued','uploading','uploaded','failed','replaced') NOT NULL DEFAULT 'queued';--> statement-breakpoint
ALTER TABLE `buyer_enquiries` MODIFY COLUMN `batchId` int;--> statement-breakpoint
ALTER TABLE `sync_logs` MODIFY COLUMN `syncStatus` enum('Pending Sync','Syncing','Synced','Sync Failed','Conflict') NOT NULL;--> statement-breakpoint
ALTER TABLE `batch_evidence` ADD `mimeType` varchar(100);--> statement-breakpoint
ALTER TABLE `batch_evidence` ADD `byteSize` int;--> statement-breakpoint
ALTER TABLE `buyer_enquiries` ADD `productLotId` int;--> statement-breakpoint
ALTER TABLE `supplier_profiles` ADD `organisationId` int;--> statement-breakpoint
ALTER TABLE `sync_logs` ADD `organisationId` int;--> statement-breakpoint
ALTER TABLE `sync_logs` ADD `payloadHash` varchar(128);--> statement-breakpoint
ALTER TABLE `sync_logs` ADD CONSTRAINT `sync_org_record_unique` UNIQUE(`organisationId`,`localRecordId`);--> statement-breakpoint
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `batch_contributions` ADD CONSTRAINT `batch_contributions_warehouseBatchId_warehouse_batches_id_fk` FOREIGN KEY (`warehouseBatchId`) REFERENCES `warehouse_batches`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `batch_contributions` ADD CONSTRAINT `batch_contributions_collectionRecordId_collection_records_id_fk` FOREIGN KEY (`collectionRecordId`) REFERENCES `collection_records`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `collection_records` ADD CONSTRAINT `collection_records_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `collection_records` ADD CONSTRAINT `collection_records_collectorId_collectors_id_fk` FOREIGN KEY (`collectorId`) REFERENCES `collectors`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `collection_records` ADD CONSTRAINT `collection_records_locationId_sourcing_locations_id_fk` FOREIGN KEY (`locationId`) REFERENCES `sourcing_locations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `collection_records` ADD CONSTRAINT `collection_records_fieldAgentId_users_id_fk` FOREIGN KEY (`fieldAgentId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `collector_groups` ADD CONSTRAINT `collector_groups_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `collectors` ADD CONSTRAINT `collectors_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `collectors` ADD CONSTRAINT `collectors_groupId_collector_groups_id_fk` FOREIGN KEY (`groupId`) REFERENCES `collector_groups`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `customers` ADD CONSTRAINT `customers_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `expenses` ADD CONSTRAINT `expenses_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inventory_balances` ADD CONSTRAINT `inventory_balances_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `inventory_balances` ADD CONSTRAINT `inventory_balances_productId_products_id_fk` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `organisation_invitations` ADD CONSTRAINT `organisation_invitations_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `organisation_members` ADD CONSTRAINT `organisation_members_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `organisation_members` ADD CONSTRAINT `organisation_members_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `payments` ADD CONSTRAINT `payments_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `processing_events` ADD CONSTRAINT `processing_events_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `processing_events` ADD CONSTRAINT `processing_events_responsibleOfficerId_users_id_fk` FOREIGN KEY (`responsibleOfficerId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `processing_inputs` ADD CONSTRAINT `processing_inputs_processingEventId_processing_events_id_fk` FOREIGN KEY (`processingEventId`) REFERENCES `processing_events`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `processing_inputs` ADD CONSTRAINT `processing_inputs_warehouseBatchId_warehouse_batches_id_fk` FOREIGN KEY (`warehouseBatchId`) REFERENCES `warehouse_batches`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `processing_outputs` ADD CONSTRAINT `processing_outputs_processingEventId_processing_events_id_fk` FOREIGN KEY (`processingEventId`) REFERENCES `processing_events`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `processing_outputs` ADD CONSTRAINT `processing_outputs_productLotId_product_lots_id_fk` FOREIGN KEY (`productLotId`) REFERENCES `product_lots`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product_lots` ADD CONSTRAINT `product_lots_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `product_lots` ADD CONSTRAINT `product_lots_processingEventId_processing_events_id_fk` FOREIGN KEY (`processingEventId`) REFERENCES `processing_events`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_productLotId_product_lots_id_fk` FOREIGN KEY (`productLotId`) REFERENCES `product_lots`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sale_items` ADD CONSTRAINT `sale_items_saleId_sales_id_fk` FOREIGN KEY (`saleId`) REFERENCES `sales`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sale_items` ADD CONSTRAINT `sale_items_productId_products_id_fk` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sales` ADD CONSTRAINT `sales_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sales` ADD CONSTRAINT `sales_customerId_customers_id_fk` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sales` ADD CONSTRAINT `sales_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sourcing_locations` ADD CONSTRAINT `sourcing_locations_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_productId_products_id_fk` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `subscriptions` ADD CONSTRAINT `subscriptions_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `warehouse_batches` ADD CONSTRAINT `warehouse_batches_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `warehouse_batches` ADD CONSTRAINT `warehouse_batches_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `batch_contribution_batch_idx` ON `batch_contributions` (`warehouseBatchId`);--> statement-breakpoint
CREATE INDEX `collection_record_org_idx` ON `collection_records` (`organisationId`);--> statement-breakpoint
CREATE INDEX `collection_record_collector_idx` ON `collection_records` (`collectorId`);--> statement-breakpoint
CREATE INDEX `collector_group_org_idx` ON `collector_groups` (`organisationId`);--> statement-breakpoint
CREATE INDEX `collector_org_idx` ON `collectors` (`organisationId`);--> statement-breakpoint
CREATE INDEX `organisation_member_org_idx` ON `organisation_members` (`organisationId`);--> statement-breakpoint
CREATE INDEX `processing_event_org_idx` ON `processing_events` (`organisationId`);--> statement-breakpoint
CREATE INDEX `sourcing_location_org_idx` ON `sourcing_locations` (`organisationId`);--> statement-breakpoint
CREATE INDEX `warehouse_batch_org_idx` ON `warehouse_batches` (`organisationId`);--> statement-breakpoint
ALTER TABLE `buyer_enquiries` ADD CONSTRAINT `buyer_enquiries_productLotId_product_lots_id_fk` FOREIGN KEY (`productLotId`) REFERENCES `product_lots`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `supplier_profiles` ADD CONSTRAINT `supplier_profiles_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sync_logs` ADD CONSTRAINT `sync_logs_organisationId_organisations_id_fk` FOREIGN KEY (`organisationId`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `supplier_profile_org_idx` ON `supplier_profiles` (`organisationId`);