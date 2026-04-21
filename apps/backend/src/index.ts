import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import redis from '@fastify/redis';
import * as Sentry from '@sentry/node';
import { prismaPlugin } from './plugins/prisma';
import { healthRoutes } from './routes/health';
import { serviceRoutes } from './routes/services';
import { incidentRoutes } from './routes/incidents';
import { uptimeRoutes } from './routes/uptime';

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? '0.0.0.0';

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    tracesSampleRate: 0.2,
    environment: process.env.NODE_ENV ?? 'development',
  });
}

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? 'info',
    transport:
      process.env.NODE_ENV !== 'production'
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
            },
          }
        : undefined,
  },
});

async function bootstrap() {
  await app.register(cors, {
    origin: true,
  });

  await app.register(rateLimit, {
    global: true,
    max: Number(process.env.RATE_LIMIT_MAX ?? 120),
    timeWindow: process.env.RATE_LIMIT_WINDOW ?? '1 minute',
  });

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'BankStatus Colombia API',
        version: '1.0.0',
        description: 'Operational status API for monitored Colombian financial services.',
      },
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/docs',
  });

  if (process.env.REDIS_URL) {
    try {
      await app.register(redis, {
        url: process.env.REDIS_URL,
      });
      app.log.info('Redis cache connected');
    } catch (error) {
      app.log.warn({ error }, 'Redis cache unavailable, continuing without cache');
    }
  } else {
    app.log.warn('REDIS_URL not set, running without Redis cache');
  }

  await app.register(prismaPlugin);
  await app.register(healthRoutes);
  await app.register(serviceRoutes);
  await app.register(incidentRoutes);
  await app.register(uptimeRoutes);

  app.setErrorHandler((error, request, reply) => {
    app.log.error({ error, path: request.url }, 'Unhandled API error');
    Sentry.captureException(error);
    reply.status(500).send({ message: 'Internal Server Error' });
  });

  await app.listen({ host, port });
  app.log.info(`Backend listening on http://${host}:${port}`);
}

bootstrap().catch((error) => {
  app.log.error(error);
  Sentry.captureException(error);
  process.exit(1);
});
