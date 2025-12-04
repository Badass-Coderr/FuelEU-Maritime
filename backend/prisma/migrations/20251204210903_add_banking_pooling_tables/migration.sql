-- CreateTable
CREATE TABLE "BankEntry" (
    "id" SERIAL NOT NULL,
    "routeId" TEXT,
    "year" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "applied" BOOLEAN NOT NULL DEFAULT false,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BankEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pool" (
    "id" SERIAL NOT NULL,
    "poolId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "poolSum" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Pool_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoolMember" (
    "id" SERIAL NOT NULL,
    "poolId" TEXT NOT NULL,
    "routeId" TEXT NOT NULL,
    "cb_before" DOUBLE PRECISION NOT NULL,
    "cb_after" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoolMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BankEntry_year_idx" ON "BankEntry"("year");

-- CreateIndex
CREATE INDEX "BankEntry_routeId_idx" ON "BankEntry"("routeId");

-- CreateIndex
CREATE UNIQUE INDEX "Pool_poolId_key" ON "Pool"("poolId");

-- CreateIndex
CREATE INDEX "Pool_year_idx" ON "Pool"("year");

-- CreateIndex
CREATE INDEX "PoolMember_poolId_idx" ON "PoolMember"("poolId");

-- CreateIndex
CREATE INDEX "PoolMember_routeId_idx" ON "PoolMember"("routeId");

-- AddForeignKey
ALTER TABLE "PoolMember" ADD CONSTRAINT "PoolMember_poolId_fkey" FOREIGN KEY ("poolId") REFERENCES "Pool"("poolId") ON DELETE RESTRICT ON UPDATE CASCADE;
