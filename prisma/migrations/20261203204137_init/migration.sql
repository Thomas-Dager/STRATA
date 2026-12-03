-- CreateTable
CREATE TABLE "UserProfile" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default-user',
    "displayName" TEXT NOT NULL DEFAULT 'Curador',
    "xp" INTEGER NOT NULL DEFAULT 0,
    "rankTitle" TEXT NOT NULL DEFAULT 'Aprendiz de Campo',
    "currentStreak" INTEGER NOT NULL DEFAULT 0,
    "longestStreak" INTEGER NOT NULL DEFAULT 0,
    "lastActiveDate" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Period" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startMya" REAL NOT NULL,
    "endMya" REAL NOT NULL,
    "colorHex" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "climateSummary" TEXT NOT NULL,
    "oxygenPercent" REAL NOT NULL,
    "co2Ppm" INTEGER NOT NULL,
    "geographySummary" TEXT NOT NULL,
    "order" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "GeologicalEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "mya" REAL NOT NULL,
    "category" TEXT NOT NULL,
    "impactLevel" INTEGER NOT NULL,
    "summary" TEXT NOT NULL,
    "scientificDetail" TEXT NOT NULL,
    "modernEvidence" TEXT NOT NULL,
    "periodId" TEXT NOT NULL,
    CONSTRAINT "GeologicalEvent_periodId_fkey" FOREIGN KEY ("periodId") REFERENCES "Period" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Dinosaur" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "meaning" TEXT NOT NULL,
    "pronunciation" TEXT NOT NULL,
    "periodId" TEXT NOT NULL,
    "epochLabel" TEXT NOT NULL,
    "clade" TEXT NOT NULL,
    "diet" TEXT NOT NULL,
    "lengthMeters" REAL NOT NULL,
    "heightMeters" REAL NOT NULL,
    "weightKg" REAL NOT NULL,
    "regionName" TEXT NOT NULL,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "formation" TEXT NOT NULL,
    "discoveryYear" INTEGER NOT NULL,
    "isRecentDiscovery" BOOLEAN NOT NULL DEFAULT false,
    "summary" TEXT NOT NULL,
    "paleobiology" TEXT NOT NULL,
    "modernScience" TEXT NOT NULL,
    "mythTitle" TEXT NOT NULL,
    "mythText" TEXT NOT NULL,
    "scienceRealityText" TEXT NOT NULL,
    "curiousFactsJson" TEXT NOT NULL,
    "paleoartPath" TEXT NOT NULL,
    "silhouetteType" TEXT NOT NULL,
    "wikimediaQuery" TEXT NOT NULL,
    CONSTRAINT "Dinosaur_periodId_fkey" FOREIGN KEY ("periodId") REFERENCES "Period" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserSpeciesProgress" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "profileId" TEXT NOT NULL,
    "dinosaurId" TEXT NOT NULL,
    "masteryLevel" INTEGER NOT NULL DEFAULT 0,
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "unlockedAt" DATETIME,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserSpeciesProgress_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "UserProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserSpeciesProgress_dinosaurId_fkey" FOREIGN KEY ("dinosaurId") REFERENCES "Dinosaur" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LearningPath" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "estimatedMins" INTEGER NOT NULL,
    "accentColor" TEXT NOT NULL,
    "order" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Lesson" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pathId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "xpReward" INTEGER NOT NULL DEFAULT 100,
    "contentJson" TEXT NOT NULL,
    "quizJson" TEXT NOT NULL,
    CONSTRAINT "Lesson_pathId_fkey" FOREIGN KEY ("pathId") REFERENCES "LearningPath" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LessonDinosaur" (
    "lessonId" TEXT NOT NULL,
    "dinosaurId" TEXT NOT NULL,
    "targetMastery" INTEGER NOT NULL DEFAULT 1,

    PRIMARY KEY ("lessonId", "dinosaurId"),
    CONSTRAINT "LessonDinosaur_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "LessonDinosaur_dinosaurId_fkey" FOREIGN KEY ("dinosaurId") REFERENCES "Dinosaur" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserLessonProgress" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "profileId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "bestScore" INTEGER NOT NULL DEFAULT 0,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "completedAt" DATETIME,
    CONSTRAINT "UserLessonProgress_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "UserProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserLessonProgress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MediaCache" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cacheKey" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "thumbUrl" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "fetchedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "PaleontologistMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "profileId" TEXT NOT NULL,
    "contextType" TEXT NOT NULL,
    "contextSlug" TEXT,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PaleontologistMessage_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "UserProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Period_slug_key" ON "Period"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "GeologicalEvent_slug_key" ON "GeologicalEvent"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Dinosaur_slug_key" ON "Dinosaur"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "UserSpeciesProgress_profileId_dinosaurId_key" ON "UserSpeciesProgress"("profileId", "dinosaurId");

-- CreateIndex
CREATE UNIQUE INDEX "LearningPath_slug_key" ON "LearningPath"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Lesson_slug_key" ON "Lesson"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "UserLessonProgress_profileId_lessonId_key" ON "UserLessonProgress"("profileId", "lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "MediaCache_cacheKey_key" ON "MediaCache"("cacheKey");
