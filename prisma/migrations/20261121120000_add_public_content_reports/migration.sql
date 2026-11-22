CREATE TABLE "PublicContentReport" (
    "id" TEXT NOT NULL,
    "videoId" TEXT,
    "videoTitle" TEXT,
    "pageUrl" TEXT,
    "reason" TEXT NOT NULL,
    "details" TEXT,
    "contactEmail" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PublicContentReport_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PublicContentReport_createdAt_idx" ON "PublicContentReport"("createdAt");
