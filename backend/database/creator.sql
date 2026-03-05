-- Enhanced Database Schema for Buzz Ticketing System with Task Management

CREATE DATABASE IF NOT EXISTS `ticketing`;

USE `ticketing`;

-- Original events table
CREATE TABLE IF NOT EXISTS `events` (
    `name` varchar(255) NOT NULL,
    `ownerEmail` varchar(255) NOT NULL DEFAULT '',
    `displayContent` text NOT NULL COMMENT 'json',
    `formExpressions` text NOT NULL COMMENT 'json with key for fields and regex for values',
    `registrationAllowed` tinyint(4) NOT NULL DEFAULT 0 COMMENT 'boolean value',
    PRIMARY KEY (`name`)
);

-- Original responses table  
CREATE TABLE IF NOT EXISTS `responses` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `userEmail` varchar(255),
    `eventName` varchar(255) NOT NULL,
    `responseJson` text NOT NULL,
    `lastUpdate` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp() COMMENT 'only for bookkeeping. do not update manually',
    CONSTRAINT `fk_eventName` FOREIGN KEY (`eventName`) REFERENCES `events` (`name`) ON DELETE NO ACTION ON UPDATE CASCADE
);

-- Table for storing tasks (similar to events but with task-specific fields)
CREATE TABLE IF NOT EXISTS `tasks` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` varchar(255) NOT NULL,
    `description` text NOT NULL,
    `points` int NOT NULL DEFAULT 0,
    `createdBy` varchar(255) NOT NULL,
    `status` enum('active', 'inactive') NOT NULL DEFAULT 'active',
    `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `category` varchar(100) DEFAULT 'general',
    INDEX `idx_status` (`status`),
    INDEX `idx_created_by` (`createdBy`)
);

-- Table for task submissions
CREATE TABLE IF NOT EXISTS `task_submissions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `taskId` int NOT NULL,
    `userEmail` varchar(255) NOT NULL,
    `imageUrl` varchar(500) NOT NULL,
    `submissionDetails` text,
    `status` enum('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    `submittedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `reviewedAt` datetime NULL,
    `reviewedBy` varchar(255) NULL,
    `reviewComments` text NULL,
    FOREIGN KEY (`taskId`) REFERENCES `tasks`(`id`) ON DELETE CASCADE,
    INDEX `idx_user_task` (`userEmail`, `taskId`),
    INDEX `idx_status` (`status`),
    UNIQUE KEY `unique_user_task` (`userEmail`, `taskId`)
);

-- Table for user points and leaderboard
CREATE TABLE IF NOT EXISTS `user_points` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `userEmail` varchar(255) NOT NULL UNIQUE,
    `totalPoints` int NOT NULL DEFAULT 0,
    `lastUpdated` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_points` (`totalPoints` DESC),
    INDEX `idx_user` (`userEmail`)
);

-- Table for tracking point transactions
CREATE TABLE IF NOT EXISTS `point_transactions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `userEmail` varchar(255) NOT NULL,
    `taskId` int NOT NULL,
    `points` int NOT NULL,
    `transactionType` enum('earned', 'deducted') NOT NULL DEFAULT 'earned',
    `reason` varchar(255) NOT NULL,
    `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`taskId`) REFERENCES `tasks`(`id`) ON DELETE CASCADE,
    INDEX `idx_user_transaction` (`userEmail`, `createdAt`),
    INDEX `idx_task` (`taskId`)
);
