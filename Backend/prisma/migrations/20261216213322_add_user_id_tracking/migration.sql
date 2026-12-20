-- AlterTable
ALTER TABLE "Cycle_Session" ADD COLUMN     "userId" INTEGER;

-- AlterTable
ALTER TABLE "Machine" ADD COLUMN     "reserved_UserId" INTEGER;

-- AlterTable
ALTER TABLE "Notify_queue" ADD COLUMN     "userId" INTEGER;

-- AddForeignKey
ALTER TABLE "Machine" ADD CONSTRAINT "Machine_reserved_UserId_fkey" FOREIGN KEY ("reserved_UserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cycle_Session" ADD CONSTRAINT "Cycle_Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notify_queue" ADD CONSTRAINT "Notify_queue_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
