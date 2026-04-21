CREATE TYPE "ServiceStatus" AS ENUM ('OPERATIONAL', 'DEGRADED', 'OUTAGE', 'UNKNOWN');
CREATE TYPE "Severity" AS ENUM ('minor', 'major', 'critical');

CREATE TABLE "services" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "website" TEXT NOT NULL,
    "status_page" TEXT,
    "check_url" TEXT NOT NULL,
    "expected_substring" TEXT,
    "timeout_ms" INTEGER NOT NULL DEFAULT 4500,
    "current_status" "ServiceStatus" NOT NULL DEFAULT 'UNKNOWN',
    "last_checked_at" TIMESTAMP(3),
    "last_response_time" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "checks" (
    "id" TEXT NOT NULL,
    "service_id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "response_time" INTEGER,
    "http_status" INTEGER,
    "success" BOOLEAN NOT NULL,
    CONSTRAINT "checks_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "incidents" (
    "id" TEXT NOT NULL,
    "service_id" TEXT NOT NULL,
    "start_time" TIMESTAMP(3) NOT NULL,
    "end_time" TIMESTAMP(3),
    "severity" "Severity" NOT NULL,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "incidents_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "uptime_daily" (
    "service_id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "uptime_percentage" DOUBLE PRECISION NOT NULL,
    CONSTRAINT "uptime_daily_pkey" PRIMARY KEY ("service_id","date")
);

CREATE UNIQUE INDEX "services_slug_key" ON "services"("slug");
CREATE INDEX "checks_service_id_timestamp_idx" ON "checks"("service_id", "timestamp" DESC);
CREATE INDEX "incidents_service_id_start_time_idx" ON "incidents"("service_id", "start_time" DESC);
CREATE INDEX "uptime_daily_date_idx" ON "uptime_daily"("date");

ALTER TABLE "checks" ADD CONSTRAINT "checks_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "uptime_daily" ADD CONSTRAINT "uptime_daily_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE;
