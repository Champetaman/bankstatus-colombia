import { Queue, Worker } from 'bullmq';
import { PrismaClient, type ServiceStatus } from '@prisma/client';
import { DEFAULT_CHECK_TIMEOUT_MS, DEGRADED_LATENCY_MS, MONITORED_SERVICES, MONITOR_INTERVAL_SECONDS } from '@bankstatus/config';
import IORedis from 'ioredis';
import pino from 'pino';
import * as Sentry from '@sentry/node';

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
});

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    tracesSampleRate: 0.2,
    environment: process.env.NODE_ENV ?? 'development',
  });
}

const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
const queueConnection = {
  url: redisUrl,
};
const cacheConnection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
const prisma = new PrismaClient();
const queueName = 'monitor-checks';
const queue = new Queue(queueName, { connection: queueConnection });

interface MonitorJobPayload {
  serviceId: string;
}

function evaluateServiceStatus(recentChecks: Array<{ success: boolean; responseTime: number | null }>): ServiceStatus {
  if (recentChecks.length < 3) {
    return 'UNKNOWN';
  }

  const failures = recentChecks.filter((check) => !check.success).length;
  const slowResponses = recentChecks.filter(
    (check) => check.success && (check.responseTime ?? Number.MAX_SAFE_INTEGER) > DEGRADED_LATENCY_MS,
  ).length;

  if (failures >= 3) {
    return 'OUTAGE';
  }

  if (failures > 0 || slowResponses >= 2) {
    return 'DEGRADED';
  }

  return 'OPERATIONAL';
}

async function seedServicesIfNeeded() {
  const serviceCount = await prisma.service.count();
  if (serviceCount > 0) {
    return;
  }

  for (const service of MONITORED_SERVICES) {
    await prisma.service.create({
      data: {
        name: service.name,
        slug: service.slug,
        website: service.website,
        statusPage: service.statusPage ?? null,
        checkUrl: service.checkUrl,
        expectedSubstring: service.expectedSubstring ?? null,
        timeoutMs: service.timeoutMs ?? DEFAULT_CHECK_TIMEOUT_MS,
      },
    });
  }

  logger.info('Initial service catalog created');
}

async function performHttpCheck(
  url: string,
  expectedSubstring: string | null,
  timeoutMs: number,
): Promise<{ success: boolean; responseTime: number | null; httpStatus: number | null }> {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'BankStatusColombia/1.0 (synthetic-monitor)',
      },
    });

    const body = await response.text();
    const responseTime = Date.now() - startedAt;
    const valid = expectedSubstring ? body.toLowerCase().includes(expectedSubstring.toLowerCase()) : true;
    const success = response.ok && valid;

    return {
      success,
      responseTime,
      httpStatus: response.status,
    };
  } catch (error) {
    logger.warn({ error, url }, 'Synthetic check failed');
    Sentry.captureException(error);
    return {
      success: false,
      responseTime: null,
      httpStatus: null,
    };
  } finally {
    clearTimeout(timeoutHandle);
  }
}

async function updateDailyUptime(serviceId: string) {
  const dayStart = new Date();
  dayStart.setUTCHours(0, 0, 0, 0);

  const checks = await prisma.check.findMany({
    where: {
      serviceId,
      timestamp: {
        gte: dayStart,
      },
    },
    select: {
      success: true,
    },
  });

  if (!checks.length) {
    return;
  }

  const successfulChecks = checks.filter((check) => check.success).length;
  const uptimePercentage = Number(((successfulChecks / checks.length) * 100).toFixed(2));

  await prisma.uptimeDaily.upsert({
    where: {
      serviceId_date: {
        serviceId,
        date: dayStart,
      },
    },
    update: {
      uptimePercentage,
    },
    create: {
      serviceId,
      date: dayStart,
      uptimePercentage,
    },
  });
}

async function syncIncidentState(serviceId: string, nextStatus: ServiceStatus) {
  const openIncident = await prisma.incident.findFirst({
    where: {
      serviceId,
      endTime: null,
    },
    orderBy: {
      startTime: 'desc',
    },
  });

  if (nextStatus === 'OPERATIONAL') {
    if (openIncident) {
      await prisma.incident.update({
        where: { id: openIncident.id },
        data: {
          endTime: new Date(),
        },
      });
    }
    return;
  }

  if (nextStatus !== 'OUTAGE' && nextStatus !== 'DEGRADED') {
    return;
  }

  const severity = nextStatus === 'OUTAGE' ? 'critical' : 'major';
  const description =
    nextStatus === 'OUTAGE'
      ? 'Service appears unavailable from synthetic checks.'
      : 'Service has elevated latency or intermittent errors.';

  if (!openIncident) {
    await prisma.incident.create({
      data: {
        serviceId,
        startTime: new Date(),
        severity,
        description,
      },
    });
    return;
  }

  if (openIncident.severity !== severity || openIncident.description !== description) {
    await prisma.incident.update({
      where: {
        id: openIncident.id,
      },
      data: {
        severity,
        description,
      },
    });
  }
}

async function invalidateApiCache() {
  const patterns = ['services:*', 'incidents:*', 'uptime:*'];
  for (const pattern of patterns) {
    const keys = await cacheConnection.keys(pattern);
    if (keys.length > 0) {
      await cacheConnection.del(keys);
    }
  }
}

const monitorWorker = new Worker<MonitorJobPayload>(
  queueName,
  async (job) => {
    const service = await prisma.service.findUnique({
      where: {
        id: job.data.serviceId,
      },
    });

    if (!service) {
      logger.warn({ serviceId: job.data.serviceId }, 'Service not found for check job');
      return;
    }

    const result = await performHttpCheck(service.checkUrl, service.expectedSubstring, service.timeoutMs);
    const now = new Date();

    await prisma.check.create({
      data: {
        serviceId: service.id,
        timestamp: now,
        responseTime: result.responseTime,
        httpStatus: result.httpStatus,
        success: result.success,
      },
    });

    const recentChecks = await prisma.check.findMany({
      where: {
        serviceId: service.id,
      },
      orderBy: {
        timestamp: 'desc',
      },
      take: 5,
      select: {
        success: true,
        responseTime: true,
      },
    });

    const currentStatus = evaluateServiceStatus(recentChecks);

    await prisma.service.update({
      where: {
        id: service.id,
      },
      data: {
        currentStatus,
        lastCheckedAt: now,
        lastResponseTime: result.responseTime,
      },
    });

    await syncIncidentState(service.id, currentStatus);
    await updateDailyUptime(service.id);
    await invalidateApiCache();

    logger.info(
      {
        service: service.slug,
        status: currentStatus,
        success: result.success,
        latencyMs: result.responseTime,
      },
      'Synthetic check completed',
    );
  },
  { connection: queueConnection, concurrency: Number(process.env.WORKER_CONCURRENCY ?? 5) },
);

async function enqueueChecksForAllServices() {
  const services = await prisma.service.findMany({
    select: {
      id: true,
      slug: true,
    },
  });

  if (!services.length) {
    logger.warn('No services found, skipping queue scheduling');
    return;
  }

  await queue.addBulk(
    services.map((service) => ({
      name: `check:${service.slug}`,
      data: { serviceId: service.id },
      opts: {
        removeOnComplete: {
          age: 3600,
          count: 5000,
        },
        removeOnFail: {
          age: 24 * 3600,
          count: 5000,
        },
      },
    })),
  );

  logger.info({ serviceCount: services.length }, 'Scheduled synthetic checks');
}

async function bootstrap() {
  await prisma.$connect();
  await seedServicesIfNeeded();

  await enqueueChecksForAllServices();
  setInterval(enqueueChecksForAllServices, MONITOR_INTERVAL_SECONDS * 1000);

  monitorWorker.on('failed', (job, error) => {
    logger.error({ jobId: job?.id, error }, 'Worker job failed');
    Sentry.captureException(error);
  });

  logger.info('Monitoring worker started');
}

bootstrap().catch(async (error) => {
  logger.error({ error }, 'Worker bootstrap failed');
  Sentry.captureException(error);
  await prisma.$disconnect();
  process.exit(1);
});

async function shutdown(signal: string) {
  logger.info({ signal }, 'Shutting down worker');
  await monitorWorker.close();
  await queue.close();
  await prisma.$disconnect();
  await cacheConnection.quit();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
