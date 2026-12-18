-- CreateTable
CREATE TABLE `optimization_runs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `asin` VARCHAR(10) NOT NULL,
    `originalTitle` TEXT NOT NULL,
    `originalBullets` JSON NOT NULL,
    `originalDescription` TEXT NOT NULL,
    `optimizedTitle` TEXT NOT NULL,
    `optimizedBullets` JSON NOT NULL,
    `optimizedDescription` TEXT NOT NULL,
    `suggestedKeywords` JSON NOT NULL,
    `model` VARCHAR(50) NOT NULL,
    `promptVersion` VARCHAR(20) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `optimization_runs_asin_createdAt_idx`(`asin`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
