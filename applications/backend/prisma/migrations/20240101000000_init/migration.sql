-- CreateTable
CREATE TABLE "urls" (
    "shortCode" TEXT NOT NULL,
    "originalUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "urls_pkey" PRIMARY KEY ("shortCode")
);

-- CreateTable
CREATE TABLE "url_click_events" (
    "id" TEXT NOT NULL,
    "shortCode" TEXT NOT NULL,
    "clickedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "referer" TEXT,
    "ipAddress" TEXT,

    CONSTRAINT "url_click_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "url_click_events_shortCode_idx" ON "url_click_events"("shortCode");

-- CreateIndex
CREATE UNIQUE INDEX "urls_originalUrl_key" ON "urls"("originalUrl");

-- AddForeignKey
ALTER TABLE "url_click_events" ADD CONSTRAINT "url_click_events_shortCode_fkey" FOREIGN KEY ("shortCode") REFERENCES "urls"("shortCode") ON DELETE CASCADE ON UPDATE CASCADE;
