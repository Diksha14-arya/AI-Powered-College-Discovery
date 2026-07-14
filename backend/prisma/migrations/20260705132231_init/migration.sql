-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "College" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "lat" REAL NOT NULL,
    "lng" REAL NOT NULL,
    "globalRanking" INTEGER,
    "nationalRanking" INTEGER NOT NULL,
    "fees" INTEGER NOT NULL,
    "feesStr" TEXT NOT NULL,
    "avgPackage" TEXT NOT NULL,
    "highestPackage" TEXT NOT NULL,
    "placementRate" INTEGER NOT NULL,
    "courses" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "campusSize" TEXT NOT NULL,
    "accreditation" TEXT NOT NULL,
    "hostelFee" INTEGER NOT NULL,
    "scholarships" TEXT NOT NULL,
    "placementsReview" TEXT NOT NULL,
    "facultyReview" TEXT NOT NULL,
    "hostelReview" TEXT NOT NULL,
    "campusLifeReview" TEXT NOT NULL,
    "foodReview" TEXT NOT NULL,
    "infraReview" TEXT NOT NULL,
    "clubsReview" TEXT NOT NULL,
    "researchReview" TEXT NOT NULL,
    "overallSentiment" TEXT NOT NULL,
    "sentimentScore" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "author" TEXT NOT NULL,
    "avatar" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "reputation" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "votes" INTEGER NOT NULL DEFAULT 0,
    "answers" INTEGER NOT NULL DEFAULT 0,
    "tags" TEXT NOT NULL,
    "collegeId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Question_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Scholarship" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "criteria" TEXT NOT NULL,
    "deadline" TEXT NOT NULL,
    "category" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
