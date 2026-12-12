-- CreateEnum
CREATE TYPE "CollegeControl" AS ENUM ('PUBLIC', 'PRIVATE_NONPROFIT', 'PRIVATE_FORPROFIT');

-- CreateEnum
CREATE TYPE "TestPolicy" AS ENUM ('REQUIRED', 'OPTIONAL', 'BLIND', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "IntlAid" AS ENUM ('NEED_BLIND', 'NEED_AWARE', 'LIMITED', 'NONE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "RoundKind" AS ENUM ('EARLY_DECISION', 'EARLY_DECISION_2', 'EARLY_ACTION', 'RESTRICTIVE_EARLY_ACTION', 'REGULAR', 'ROLLING');

-- CreateEnum
CREATE TYPE "FitBand" AS ENUM ('REACH', 'MATCH', 'SAFETY');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('CONSIDERING', 'APPLYING', 'SUBMITTED', 'ACCEPTED', 'WAITLISTED', 'DEFERRED', 'REJECTED', 'WITHDRAWN', 'ENROLLED');

-- CreateEnum
CREATE TYPE "StepState" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'DONE', 'NOT_NEEDED');

-- CreateEnum
CREATE TYPE "ReportStatusCollege" AS ENUM ('OPEN', 'FIXED', 'DISMISSED');

-- CreateEnum
CREATE TYPE "EssayKind" AS ENUM ('PERSONAL', 'SUPPLEMENT', 'ACTIVITY', 'OTHER');

-- CreateEnum
CREATE TYPE "ReviewState" AS ENUM ('REQUESTED', 'IN_REVIEW', 'RETURNED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RecommenderState" AS ENUM ('NOT_ASKED', 'ASKED', 'AGREED', 'SUBMITTED');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "applyingUS" BOOLEAN,
ADD COLUMN     "country" TEXT,
ADD COLUMN     "deletionScheduledAt" TIMESTAMP(3),
ADD COLUMN     "grade" TEXT,
ADD COLUMN     "parentEmail" TEXT,
ADD COLUMN     "parentSeesEssays" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "startYear" INTEGER,
ADD COLUMN     "studyMinutes" INTEGER,
ADD COLUMN     "studyTime" TEXT;

-- CreateTable
CREATE TABLE "College" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "unitId" INTEGER,
    "city" TEXT,
    "state" TEXT,
    "control" "CollegeControl",
    "undergradSize" INTEGER,
    "acceptanceRate" DOUBLE PRECISION,
    "sat25" INTEGER,
    "sat75" INTEGER,
    "testPolicy" "TestPolicy" NOT NULL DEFAULT 'UNKNOWN',
    "intlAid" "IntlAid" NOT NULL DEFAULT 'UNKNOWN',
    "costOfAttendance" INTEGER,
    "tuitionOutOfState" INTEGER,
    "majors" TEXT[],
    "website" TEXT,
    "timeZone" TEXT NOT NULL DEFAULT 'America/New_York',
    "aidNote" TEXT,
    "cssProfile" BOOLEAN NOT NULL DEFAULT false,
    "sample" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "checkedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "College_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollegeRound" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT NOT NULL,
    "kind" "RoundKind" NOT NULL,
    "cycleYear" INTEGER NOT NULL,
    "deadline" DATE,
    "aidDeadline" DATE,
    "decisionBy" DATE,
    "sourceUrl" TEXT,
    "verifiedAt" TIMESTAMP(3),

    CONSTRAINT "CollegeRound_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollegeRequirement" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "detail" TEXT,

    CONSTRAINT "CollegeRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollegeSource" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT NOT NULL,
    "field" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "retrievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollegeSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollegePrompt" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT NOT NULL,
    "cycleYear" INTEGER NOT NULL,
    "prompt" TEXT NOT NULL,
    "wordLimit" INTEGER,
    "required" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "CollegePrompt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollegeListEntry" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "collegeId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "fitOverride" "FitBand",
    "round" "RoundKind",
    "status" "ApplicationStatus" NOT NULL DEFAULT 'CONSIDERING',
    "rating" INTEGER,
    "notes" TEXT,
    "aidOffered" INTEGER,
    "netCost" INTEGER,
    "decidedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CollegeListEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollegeSkip" (
    "userId" TEXT NOT NULL,
    "collegeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollegeSkip_pkey" PRIMARY KEY ("userId","collegeId")
);

-- CreateTable
CREATE TABLE "ApplicationStep" (
    "id" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "state" "StepState" NOT NULL DEFAULT 'NOT_STARTED',
    "note" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApplicationStep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollegeReport" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT NOT NULL,
    "userId" TEXT,
    "field" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" "ReportStatusCollege" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollegeReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Deadline" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "dueOn" DATE NOT NULL,
    "collegeId" TEXT,
    "note" TEXT,
    "doneAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Deadline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Essay" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "collegeId" TEXT,
    "kind" "EssayKind" NOT NULL DEFAULT 'PERSONAL',
    "title" TEXT NOT NULL,
    "prompt" TEXT,
    "wordLimit" INTEGER,
    "content" TEXT NOT NULL DEFAULT '',
    "doneAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Essay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EssayVersion" (
    "id" TEXT NOT NULL,
    "essayId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EssayVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EssayFeedback" (
    "id" TEXT NOT NULL,
    "essayId" TEXT NOT NULL,
    "wordCount" INTEGER NOT NULL,
    "feedback" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EssayFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewRequest" (
    "id" TEXT NOT NULL,
    "essayId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reviewerId" TEXT,
    "state" "ReviewState" NOT NULL DEFAULT 'REQUESTED',
    "content" TEXT NOT NULL,
    "studentNote" TEXT,
    "comments" TEXT,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "returnedAt" TIMESTAMP(3),

    CONSTRAINT "ReviewRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoryTheme" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoryTheme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AidProfile" (
    "userId" TEXT NOT NULL,
    "incomeBand" TEXT,
    "savingsBand" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "payer" TEXT,
    "canPayUsd" INTEGER,
    "needsAid" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AidProfile_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "AidFormItem" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "state" "StepState" NOT NULL DEFAULT 'NOT_STARTED',
    "dueOn" DATE,

    CONSTRAINT "AidFormItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recommender" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "subject" TEXT,
    "state" "RecommenderState" NOT NULL DEFAULT 'NOT_ASKED',
    "askedOn" DATE,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Recommender_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedDrill" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "config" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedDrill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OfficialQuestionRef" (
    "id" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "skill" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "assessment" TEXT NOT NULL DEFAULT 'SAT',

    CONSTRAINT "OfficialQuestionRef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnalyticsEvent" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "name" TEXT NOT NULL,
    "props" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnalyticsEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "College_slug_key" ON "College"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "College_unitId_key" ON "College"("unitId");

-- CreateIndex
CREATE INDEX "College_state_idx" ON "College"("state");

-- CreateIndex
CREATE INDEX "College_name_idx" ON "College"("name");

-- CreateIndex
CREATE UNIQUE INDEX "CollegeRound_collegeId_kind_cycleYear_key" ON "CollegeRound"("collegeId", "kind", "cycleYear");

-- CreateIndex
CREATE UNIQUE INDEX "CollegeRequirement_collegeId_kind_key" ON "CollegeRequirement"("collegeId", "kind");

-- CreateIndex
CREATE INDEX "CollegeSource_collegeId_idx" ON "CollegeSource"("collegeId");

-- CreateIndex
CREATE INDEX "CollegePrompt_collegeId_cycleYear_idx" ON "CollegePrompt"("collegeId", "cycleYear");

-- CreateIndex
CREATE INDEX "CollegeListEntry_userId_position_idx" ON "CollegeListEntry"("userId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "CollegeListEntry_userId_collegeId_key" ON "CollegeListEntry"("userId", "collegeId");

-- CreateIndex
CREATE UNIQUE INDEX "ApplicationStep_entryId_kind_key" ON "ApplicationStep"("entryId", "kind");

-- CreateIndex
CREATE INDEX "CollegeReport_status_idx" ON "CollegeReport"("status");

-- CreateIndex
CREATE INDEX "Deadline_userId_dueOn_idx" ON "Deadline"("userId", "dueOn");

-- CreateIndex
CREATE INDEX "Essay_userId_updatedAt_idx" ON "Essay"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "EssayVersion_essayId_createdAt_idx" ON "EssayVersion"("essayId", "createdAt");

-- CreateIndex
CREATE INDEX "EssayFeedback_essayId_createdAt_idx" ON "EssayFeedback"("essayId", "createdAt");

-- CreateIndex
CREATE INDEX "ReviewRequest_state_requestedAt_idx" ON "ReviewRequest"("state", "requestedAt");

-- CreateIndex
CREATE INDEX "StoryTheme_userId_idx" ON "StoryTheme"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "AidFormItem_userId_kind_key" ON "AidFormItem"("userId", "kind");

-- CreateIndex
CREATE INDEX "Recommender_userId_idx" ON "Recommender"("userId");

-- CreateIndex
CREATE INDEX "SavedDrill_userId_idx" ON "SavedDrill"("userId");

-- CreateIndex
CREATE INDEX "OfficialQuestionRef_section_domain_idx" ON "OfficialQuestionRef"("section", "domain");

-- CreateIndex
CREATE INDEX "AnalyticsEvent_name_createdAt_idx" ON "AnalyticsEvent"("name", "createdAt");

-- AddForeignKey
ALTER TABLE "CollegeRound" ADD CONSTRAINT "CollegeRound_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollegeRequirement" ADD CONSTRAINT "CollegeRequirement_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollegeSource" ADD CONSTRAINT "CollegeSource_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollegePrompt" ADD CONSTRAINT "CollegePrompt_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollegeListEntry" ADD CONSTRAINT "CollegeListEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollegeListEntry" ADD CONSTRAINT "CollegeListEntry_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollegeSkip" ADD CONSTRAINT "CollegeSkip_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollegeSkip" ADD CONSTRAINT "CollegeSkip_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationStep" ADD CONSTRAINT "ApplicationStep_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "CollegeListEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollegeReport" ADD CONSTRAINT "CollegeReport_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollegeReport" ADD CONSTRAINT "CollegeReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deadline" ADD CONSTRAINT "Deadline_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deadline" ADD CONSTRAINT "Deadline_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Essay" ADD CONSTRAINT "Essay_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Essay" ADD CONSTRAINT "Essay_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EssayVersion" ADD CONSTRAINT "EssayVersion_essayId_fkey" FOREIGN KEY ("essayId") REFERENCES "Essay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EssayFeedback" ADD CONSTRAINT "EssayFeedback_essayId_fkey" FOREIGN KEY ("essayId") REFERENCES "Essay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewRequest" ADD CONSTRAINT "ReviewRequest_essayId_fkey" FOREIGN KEY ("essayId") REFERENCES "Essay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewRequest" ADD CONSTRAINT "ReviewRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewRequest" ADD CONSTRAINT "ReviewRequest_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StoryTheme" ADD CONSTRAINT "StoryTheme_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AidProfile" ADD CONSTRAINT "AidProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AidFormItem" ADD CONSTRAINT "AidFormItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recommender" ADD CONSTRAINT "Recommender_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedDrill" ADD CONSTRAINT "SavedDrill_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnalyticsEvent" ADD CONSTRAINT "AnalyticsEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
