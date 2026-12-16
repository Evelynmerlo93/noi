-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADOPTER', 'SHELTER', 'ADMIN');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "CatStatus" AS ENUM ('AVAILABLE', 'IN_PROCESS', 'ADOPTED');

-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "CatSex" AS ENUM ('MALE', 'FEMALE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "Compatibility" AS ENUM ('YES', 'NO', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "HealthStatus" AS ENUM ('YES', 'NO', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "CatSize" AS ENUM ('SMALL', 'MEDIUM', 'LARGE');

-- CreateEnum
CREATE TYPE "ActivityLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "Personality" AS ENUM ('AFFECTIONATE', 'CALM', 'PLAYFUL', 'INDEPENDENT', 'SHY', 'SOCIABLE', 'CURIOUS', 'ACTIVE');

-- CreateEnum
CREATE TYPE "HousingType" AS ENUM ('FLAT', 'HOUSE', 'OTHER');

-- CreateEnum
CREATE TYPE "HoursAlone" AS ENUM ('LESS_THAN_4', 'FROM_4_TO_8', 'MORE_THAN_8');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "firebaseUid" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "locality" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shelter" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nif" TEXT NOT NULL,
    "registrationNumber" TEXT NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "contactPhone" TEXT NOT NULL,
    "locality" TEXT NOT NULL,
    "website" TEXT,
    "publicAddress" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Shelter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cat" (
    "id" TEXT NOT NULL,
    "shelterId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "birthDate" DATE NOT NULL,
    "isBirthDateEstimated" BOOLEAN NOT NULL,
    "sex" "CatSex" NOT NULL,
    "size" "CatSize" NOT NULL,
    "weight" DOUBLE PRECISION,
    "photoUrl" TEXT NOT NULL,
    "story" TEXT NOT NULL,
    "personality" "Personality"[],
    "personalityNotes" TEXT,
    "activityLevel" "ActivityLevel" NOT NULL,
    "isNeutered" "HealthStatus" NOT NULL DEFAULT 'UNKNOWN',
    "isVaccinated" "HealthStatus" NOT NULL DEFAULT 'UNKNOWN',
    "isDewormed" "HealthStatus" NOT NULL DEFAULT 'UNKNOWN',
    "hasMicrochip" "HealthStatus" NOT NULL DEFAULT 'UNKNOWN',
    "hasSpecialNeeds" BOOLEAN NOT NULL,
    "healthNotes" TEXT,
    "goodWithCats" "Compatibility" NOT NULL DEFAULT 'UNKNOWN',
    "goodWithDogs" "Compatibility" NOT NULL DEFAULT 'UNKNOWN',
    "goodWithChildren" "Compatibility" NOT NULL DEFAULT 'UNKNOWN',
    "status" "CatStatus" NOT NULL DEFAULT 'AVAILABLE',
    "intakeDate" DATE NOT NULL,
    "adoptedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Favorite" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "catId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Favorite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdoptionRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "catId" TEXT NOT NULL,
    "contactPhone" TEXT NOT NULL,
    "housingType" "HousingType" NOT NULL,
    "hasChildren" BOOLEAN NOT NULL,
    "hasPets" BOOLEAN NOT NULL,
    "petsDescription" TEXT,
    "hoursAlone" "HoursAlone" NOT NULL,
    "hasExperience" BOOLEAN NOT NULL,
    "motivation" TEXT NOT NULL,
    "status" "RequestStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdoptionRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Activity" (
    "id" TEXT NOT NULL,
    "shelterId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3),
    "location" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Activity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_firebaseUid_key" ON "User"("firebaseUid");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Shelter_userId_key" ON "Shelter"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Shelter_nif_key" ON "Shelter"("nif");

-- CreateIndex
CREATE INDEX "Cat_shelterId_idx" ON "Cat"("shelterId");

-- CreateIndex
CREATE INDEX "Cat_status_idx" ON "Cat"("status");

-- CreateIndex
CREATE INDEX "Favorite_catId_idx" ON "Favorite"("catId");

-- CreateIndex
CREATE UNIQUE INDEX "Favorite_userId_catId_key" ON "Favorite"("userId", "catId");

-- CreateIndex
CREATE INDEX "AdoptionRequest_userId_catId_idx" ON "AdoptionRequest"("userId", "catId");

-- CreateIndex
CREATE INDEX "AdoptionRequest_catId_status_idx" ON "AdoptionRequest"("catId", "status");

-- CreateIndex
CREATE INDEX "Activity_shelterId_idx" ON "Activity"("shelterId");

-- CreateIndex
CREATE INDEX "Activity_startsAt_idx" ON "Activity"("startsAt");

-- AddForeignKey
ALTER TABLE "Shelter" ADD CONSTRAINT "Shelter_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cat" ADD CONSTRAINT "Cat_shelterId_fkey" FOREIGN KEY ("shelterId") REFERENCES "Shelter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Favorite" ADD CONSTRAINT "Favorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Favorite" ADD CONSTRAINT "Favorite_catId_fkey" FOREIGN KEY ("catId") REFERENCES "Cat"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdoptionRequest" ADD CONSTRAINT "AdoptionRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdoptionRequest" ADD CONSTRAINT "AdoptionRequest_catId_fkey" FOREIGN KEY ("catId") REFERENCES "Cat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_shelterId_fkey" FOREIGN KEY ("shelterId") REFERENCES "Shelter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Prevent duplicate active adoption requests
CREATE UNIQUE INDEX "AdoptionRequest_active_unique"
ON "AdoptionRequest" ("userId", "catId")
WHERE "status" IN ('PENDING', 'UNDER_REVIEW', 'ACCEPTED');

-- Allow only one accepted request per cat
CREATE UNIQUE INDEX "AdoptionRequest_accepted_cat_unique"
ON "AdoptionRequest" ("catId")
WHERE "status" = 'ACCEPTED';

-- Validate activity dates
ALTER TABLE "Activity"
ADD CONSTRAINT "Activity_valid_dates"
CHECK ("endsAt" IS NULL OR "endsAt" >= "startsAt");

-- Validate shelter coordinates
ALTER TABLE "Shelter"
ADD CONSTRAINT "Shelter_valid_coordinates"
CHECK (
    ("latitude" IS NULL AND "longitude" IS NULL)
    OR (
        "latitude" IS NOT NULL
        AND "longitude" IS NOT NULL
        AND "latitude" BETWEEN -90 AND 90
        AND "longitude" BETWEEN -180 AND 180
    )
);

-- Validate activity coordinates
ALTER TABLE "Activity"
ADD CONSTRAINT "Activity_valid_coordinates"
CHECK (
    ("latitude" IS NULL AND "longitude" IS NULL)
    OR (
        "latitude" IS NOT NULL
        AND "longitude" IS NOT NULL
        AND "latitude" BETWEEN -90 AND 90
        AND "longitude" BETWEEN -180 AND 180
    )
);

-- Enable Row Level Security
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Shelter" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Cat" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Favorite" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AdoptionRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Activity" ENABLE ROW LEVEL SECURITY;