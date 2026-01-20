-- ============================================
-- Complete Database Schema DDL
-- Tarot Application
-- ============================================

-- ============================================
-- 1. Users Table
-- ============================================
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userName` VARCHAR(100) NOT NULL,
  `firstName` VARCHAR(100) NOT NULL,
  `lastName` VARCHAR(100) NOT NULL,
  `email` VARCHAR(50) NOT NULL,
  `password` VARCHAR(100) NULL,
  `enable` TINYINT(1) NOT NULL DEFAULT 1,
  `deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `phone` VARCHAR(100) NULL,
  `status` VARCHAR(20) NULL,
  `apiLimit` INT NULL,
  `firebaseUid` VARCHAR(128) NULL,
  `stripeCustomerId` VARCHAR(128) NULL,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_userName` (`userName`),
  UNIQUE KEY `uk_users_email` (`email`),
  UNIQUE KEY `uk_users_firebaseUid` (`firebaseUid`),
  INDEX `idx_users_enable_deleted` (`enable`, `deleted`),
  INDEX `idx_users_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 2. Roles Table
-- ============================================
CREATE TABLE IF NOT EXISTS `roles` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(500) NOT NULL,
  `createdBy` VARCHAR(100) NOT NULL DEFAULT 'SYSTEM',
  `enable` TINYINT(1) NOT NULL DEFAULT 1,
  `deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_roles_name` (`name`),
  INDEX `idx_roles_enable_deleted` (`enable`, `deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 3. Permission Table
-- ============================================
CREATE TABLE IF NOT EXISTS `permission` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(500) NOT NULL,
  `api` VARCHAR(500) NOT NULL,
  `createdBy` VARCHAR(100) NOT NULL DEFAULT 'SYSTEM',
  `enable` TINYINT(1) NOT NULL DEFAULT 1,
  `deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_permission_api` (`api`),
  INDEX `idx_permission_enable_deleted` (`enable`, `deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 4. User Roles Junction Table (ManyToMany)
-- ============================================
CREATE TABLE IF NOT EXISTS `user_roles` (
  `roleId` INT NOT NULL,
  `userId` INT NOT NULL,
  PRIMARY KEY (`roleId`, `userId`),
  INDEX `IDX_user_roles_userId` (`userId`),
  INDEX `IDX_user_roles_roleId` (`roleId`),
  CONSTRAINT `FK_user_roles_role` FOREIGN KEY (`roleId`) 
    REFERENCES `roles` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  CONSTRAINT `FK_user_roles_user` FOREIGN KEY (`userId`) 
    REFERENCES `users` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 5. Role Permissions Junction Table (ManyToMany)
-- ============================================
CREATE TABLE IF NOT EXISTS `role_permissions` (
  `roleId` INT NOT NULL,
  `permissionId` INT NOT NULL,
  PRIMARY KEY (`roleId`, `permissionId`),
  INDEX `IDX_role_permissions_roleId` (`roleId`),
  INDEX `IDX_role_permissions_permissionId` (`permissionId`),
  CONSTRAINT `FK_role_permissions_role` FOREIGN KEY (`roleId`) 
    REFERENCES `roles` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  CONSTRAINT `FK_role_permissions_permission` FOREIGN KEY (`permissionId`) 
    REFERENCES `permission` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 6. Client Token Table
-- ============================================
CREATE TABLE IF NOT EXISTS `client_token` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `token` VARCHAR(255) NOT NULL,
  `clientName` VARCHAR(100) NOT NULL,
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `createdAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_client_token_token` (`token`),
  INDEX `idx_client_token_active` (`active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 7. Cards Table
-- ============================================
CREATE TABLE IF NOT EXISTS `cards` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(200) NOT NULL COMMENT 'Full name of the card',
  `shortName` VARCHAR(100) NOT NULL COMMENT 'Short name or abbreviation',
  `value` INT NOT NULL COMMENT 'Numeric value of the card',
  `suit` VARCHAR(50) NOT NULL COMMENT 'Card suit (e.g., Major Arcana, Cups, Wands, Swords, Pentacles)',
  `type` VARCHAR(50) NOT NULL COMMENT 'Card type (e.g., Major, Minor, Court)',
  `meaningUp` TEXT NULL COMMENT 'Meaning when card is upright',
  `meaningRev` TEXT NULL COMMENT 'Meaning when card is reversed',
  `desc` TEXT NULL COMMENT 'General description of the card',
  `image` TEXT NULL COMMENT 'Image URL or path',
  `enable` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Is card enabled',
  `deleted` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Soft delete flag',
  `createdBy` VARCHAR(100) NOT NULL DEFAULT 'SYSTEM' COMMENT 'Who created this card',
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_card_name` (`name`),
  UNIQUE KEY `uk_card_shortname` (`shortName`),
  INDEX `idx_suit` (`suit`),
  INDEX `idx_type` (`type`),
  INDEX `idx_enable_deleted` (`enable`, `deleted`),
  INDEX `idx_value` (`value`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 8. Payments Table
-- ============================================
CREATE TABLE IF NOT EXISTS `payments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userId` INT NOT NULL,
  `checkoutSessionId` VARCHAR(255) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(10) NOT NULL DEFAULT 'usd',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT 'pending, success, failed, refunded',
  `paymentStatus` VARCHAR(50) NULL COMMENT 'Stripe payment_status field',
  `paymentIntentId` VARCHAR(255) NULL,
  `customerEmail` VARCHAR(255) NULL,
  `customerName` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `metadata` JSON NULL,
  `processed` TINYINT(1) NOT NULL DEFAULT 0,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payments_checkoutSessionId` (`checkoutSessionId`),
  INDEX `IDX_payments_userId` (`userId`),
  INDEX `idx_payments_status` (`status`),
  CONSTRAINT `FK_payments_user` FOREIGN KEY (`userId`) 
    REFERENCES `users` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 9. Threads Table
-- ============================================
CREATE TABLE IF NOT EXISTS `threads` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userId` INT NULL,
  `title` VARCHAR(500) NULL,
  `description` TEXT NULL,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  INDEX `IDX_threads_userId` (`userId`),
  CONSTRAINT `FK_threads_user` FOREIGN KEY (`userId`) 
    REFERENCES `users` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 10. User Query Response Table
-- ============================================
CREATE TABLE IF NOT EXISTS `user_query_response` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userId` INT NULL,
  `threadId` INT NULL,
  `query` TEXT NOT NULL,
  `cardName` VARCHAR(500) NULL,
  `cardMeaningUp` VARCHAR(500) NULL,
  `cardMeaningDown` VARCHAR(500) NULL,
  `cardDescription` VARCHAR(500) NULL,
  `cardDirection` VARCHAR(500) NULL,
  `sessionId` VARCHAR(500) NULL,
  `response` JSON NOT NULL,
  `usage` JSON NULL,
  `questionCost` DECIMAL(10, 2) NULL,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  INDEX `IDX_user_query_response_userId` (`userId`),
  INDEX `IDX_user_query_response_threadId` (`threadId`),
  INDEX `idx_user_query_response_sessionId` (`sessionId`),
  CONSTRAINT `FK_user_query_response_user` FOREIGN KEY (`userId`) 
    REFERENCES `users` (`id`) 
    ON DELETE SET NULL 
    ON UPDATE CASCADE,
  CONSTRAINT `FK_user_query_response_thread` FOREIGN KEY (`threadId`) 
    REFERENCES `threads` (`id`) 
    ON DELETE SET NULL 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 11. User OTP Table
-- ============================================
CREATE TABLE IF NOT EXISTS `user_otp` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `userId` INT NULL,
  `otp` VARCHAR(10) NOT NULL,
  `enable` TINYINT(1) NOT NULL DEFAULT 1,
  `deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `used` TINYINT(1) NOT NULL DEFAULT 0,
  `expiresAt` DATETIME NULL,
  `createdAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  INDEX `IDX_user_otp_userId` (`userId`),
  INDEX `idx_user_otp_enable_deleted_used` (`enable`, `deleted`, `used`),
  INDEX `idx_user_otp_expiresAt` (`expiresAt`),
  CONSTRAINT `FK_user_otp_user` FOREIGN KEY (`userId`) 
    REFERENCES `users` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- End of Schema Creation
-- ============================================

