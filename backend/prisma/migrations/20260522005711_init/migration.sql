-- CreateEnum
CREATE TYPE "FreightType" AS ENUM ('SIMPLES', 'AVANCADO');

-- CreateEnum
CREATE TYPE "TaxRegime" AS ENUM ('LUCRO_REAL', 'LUCRO_PRESUMIDO', 'SIMPLES_NACIONAL', 'MEI');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "plate" TEXT,
    "type" TEXT,
    "year" INTEGER,
    "capacity" DOUBLE PRECISION NOT NULL,
    "value" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Freight" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "vehicleId" TEXT,
    "description" TEXT NOT NULL,
    "type" "FreightType" NOT NULL,
    "taxRegime" "TaxRegime" NOT NULL,
    "markup" DOUBLE PRECISION NOT NULL,
    "pisCofins" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "icms" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "distanceOutward" DOUBLE PRECISION NOT NULL,
    "distanceReturn" DOUBLE PRECISION NOT NULL,
    "tripsPerMonth" DOUBLE PRECISION NOT NULL,
    "capacity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Freight_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DriverCost" (
    "id" TEXT NOT NULL,
    "freightId" TEXT NOT NULL,
    "calculateDriver" BOOLEAN NOT NULL DEFAULT false,
    "salary" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "hazardPay" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dailyAllowance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "healthInsurance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "foodAllowance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "lifeInsurance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "bonus" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "productivityBonus" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "DriverCost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Capex" (
    "id" TEXT NOT NULL,
    "freightId" TEXT NOT NULL,
    "truckValue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "truckPis" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "truckIcms" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "truckDepreciation" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "truckSelic" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "trailerValue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "trailerPis" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "trailerIcms" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "trailerDepreciation" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "trailerSelic" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "adminCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "ipvaInsurance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "licensing" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tollPerTrip" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "Capex_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VariableCost" (
    "id" TEXT NOT NULL,
    "freightId" TEXT NOT NULL,
    "dieselPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "averageConsumption" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "maintenancePerKm" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tiresQuantity" INTEGER NOT NULL DEFAULT 0,
    "costPerTireKm" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "lubricants" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cargoInsurance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "riskManagement" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "washing" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "packaging" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "VariableCost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Result" (
    "id" TEXT NOT NULL,
    "freightId" TEXT NOT NULL,
    "grossRevenue" DOUBLE PRECISION NOT NULL,
    "netRevenue" DOUBLE PRECISION NOT NULL,
    "totalFixedCost" DOUBLE PRECISION NOT NULL,
    "totalVariableCost" DOUBLE PRECISION NOT NULL,
    "totalCost" DOUBLE PRECISION NOT NULL,
    "taxes" DOUBLE PRECISION NOT NULL,
    "contributionMarginAbs" DOUBLE PRECISION NOT NULL,
    "contributionMarginPct" DOUBLE PRECISION NOT NULL,
    "breakEven" DOUBLE PRECISION NOT NULL,
    "operationalResult" DOUBLE PRECISION NOT NULL,
    "irpjCsll" DOUBLE PRECISION NOT NULL,
    "netProfit" DOUBLE PRECISION NOT NULL,
    "netProfitPct" DOUBLE PRECISION NOT NULL,
    "grossRevenuePerTrip" DOUBLE PRECISION NOT NULL,
    "netRevenuePerTrip" DOUBLE PRECISION NOT NULL,
    "revenuePerKm" DOUBLE PRECISION NOT NULL,
    "fixedCostPerKm" DOUBLE PRECISION NOT NULL,
    "totalCostPerKm" DOUBLE PRECISION NOT NULL,
    "kmPerMonth" DOUBLE PRECISION NOT NULL,
    "totalVolume" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Result_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "DriverCost_freightId_key" ON "DriverCost"("freightId");

-- CreateIndex
CREATE UNIQUE INDEX "Capex_freightId_key" ON "Capex"("freightId");

-- CreateIndex
CREATE UNIQUE INDEX "VariableCost_freightId_key" ON "VariableCost"("freightId");

-- CreateIndex
CREATE UNIQUE INDEX "Result_freightId_key" ON "Result"("freightId");

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Freight" ADD CONSTRAINT "Freight_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Freight" ADD CONSTRAINT "Freight_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DriverCost" ADD CONSTRAINT "DriverCost_freightId_fkey" FOREIGN KEY ("freightId") REFERENCES "Freight"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Capex" ADD CONSTRAINT "Capex_freightId_fkey" FOREIGN KEY ("freightId") REFERENCES "Freight"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariableCost" ADD CONSTRAINT "VariableCost_freightId_fkey" FOREIGN KEY ("freightId") REFERENCES "Freight"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Result" ADD CONSTRAINT "Result_freightId_fkey" FOREIGN KEY ("freightId") REFERENCES "Freight"("id") ON DELETE CASCADE ON UPDATE CASCADE;
