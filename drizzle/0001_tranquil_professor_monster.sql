CREATE TABLE `ndas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyName` varchar(255) NOT NULL,
	`signerName` varchar(255) NOT NULL,
	`signerTitle` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`signatureData` text NOT NULL,
	`ipAddress` varchar(45),
	`signedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ndas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `studios` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyName` varchar(255) NOT NULL,
	`contactPerson` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`studioSize` varchar(50) NOT NULL,
	`contentFocus` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `studios_id` PRIMARY KEY(`id`)
);
