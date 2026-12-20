-- CreateEnum
CREATE TYPE "Status" AS ENUM ('AVAILABLE', 'RUNNING');

-- CreateTable
CREATE TABLE "Machine" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'AVAILABLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Machine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cycle_Session" (
    "id" SERIAL NOT NULL,
    "machineId" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "Cycle_Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notify_queue" (
    "id" SERIAL NOT NULL,
    "machineId" INTEGER NOT NULL,
    "userName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notify_queue_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Cycle_Session" ADD CONSTRAINT "Cycle_Session_machineId_fkey" FOREIGN KEY ("machineId") REFERENCES "Machine"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notify_queue" ADD CONSTRAINT "Notify_queue_machineId_fkey" FOREIGN KEY ("machineId") REFERENCES "Machine"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
