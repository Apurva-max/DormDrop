/*
  Warnings:

  - You are about to drop the column `machineId` on the `Notify_queue` table. All the data in the column will be lost.

*/
-- AlterEnum
ALTER TYPE "Status" ADD VALUE 'RESERVED';

-- DropForeignKey
ALTER TABLE "Notify_queue" DROP CONSTRAINT "Notify_queue_machineId_fkey";

-- AlterTable
ALTER TABLE "Machine" ADD COLUMN     "reservedBy" TEXT;

-- AlterTable
ALTER TABLE "Notify_queue" DROP COLUMN "machineId";
