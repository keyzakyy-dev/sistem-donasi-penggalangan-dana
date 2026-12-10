-- CreateTable
CREATE TABLE `pengguna` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(100) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `kata_sandi` VARCHAR(255) NOT NULL,
    `peran` ENUM('ADMIN', 'DONATUR') NOT NULL DEFAULT 'DONATUR',
    `dibuat_pada` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `diperbarui_pada` DATETIME(3) NOT NULL,

    UNIQUE INDEX `pengguna_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `kampanye` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `id_admin` INTEGER NOT NULL,
    `judul` VARCHAR(150) NOT NULL,
    `deskripsi` TEXT NOT NULL,
    `kategori` VARCHAR(50) NOT NULL,
    `target_dana` DECIMAL(15, 0) NOT NULL,
    `batas_waktu` DATETIME(3) NOT NULL,
    `gambar_sampul` VARCHAR(255) NOT NULL,
    `dibuat_pada` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `diperbarui_pada` DATETIME(3) NOT NULL,

    INDEX `idx_kampanye_kategori_batas_waktu`(`kategori`, `batas_waktu`),
    INDEX `idx_kampanye_id_admin`(`id_admin`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `donasi` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `id_kampanye` INTEGER NOT NULL,
    `id_pengguna` INTEGER NOT NULL,
    `nominal` DECIMAL(15, 0) NOT NULL,
    `anonim` BOOLEAN NOT NULL DEFAULT false,
    `pesan_dukungan` TEXT NULL,
    `status` ENUM('MENUNGGU_VERIFIKASI', 'TERVERIFIKASI', 'DITOLAK') NOT NULL DEFAULT 'MENUNGGU_VERIFIKASI',
    `diverifikasi_pada` DATETIME(3) NULL,
    `dibuat_pada` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `diperbarui_pada` DATETIME(3) NOT NULL,

    INDEX `idx_donasi_kampanye_status`(`id_kampanye`, `status`),
    INDEX `idx_donasi_pengguna_waktu`(`id_pengguna`, `dibuat_pada`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `kabar_kampanye` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `id_kampanye` INTEGER NOT NULL,
    `id_admin` INTEGER NOT NULL,
    `judul` VARCHAR(150) NOT NULL,
    `isi` TEXT NOT NULL,
    `dibuat_pada` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `diperbarui_pada` DATETIME(3) NOT NULL,

    INDEX `idx_kabar_kampanye_waktu`(`id_kampanye`, `dibuat_pada`),
    INDEX `idx_kabar_id_admin`(`id_admin`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `kampanye` ADD CONSTRAINT `kampanye_id_admin_fkey` FOREIGN KEY (`id_admin`) REFERENCES `pengguna`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `donasi` ADD CONSTRAINT `donasi_id_kampanye_fkey` FOREIGN KEY (`id_kampanye`) REFERENCES `kampanye`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `donasi` ADD CONSTRAINT `donasi_id_pengguna_fkey` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kabar_kampanye` ADD CONSTRAINT `kabar_kampanye_id_kampanye_fkey` FOREIGN KEY (`id_kampanye`) REFERENCES `kampanye`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kabar_kampanye` ADD CONSTRAINT `kabar_kampanye_id_admin_fkey` FOREIGN KEY (`id_admin`) REFERENCES `pengguna`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

