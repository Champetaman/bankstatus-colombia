import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { withCache } from '../lib/cache';
import { percentageFromChecks } from '../lib/status';

const paramsSchema = z.object({
  slug: z.string().min(1),
});

const historyQuerySchema = z.object({
  hours: z.coerce.number().min(1).max(24 * 30).default(24),
  limit: z.coerce.number().min(1).max(3000).default(300),
});

export const serviceRoutes: FastifyPluginAsync = async (app) => {
  app.get('/services', async () =>
    withCache(app, 'services:list', 20, async () => {
      const services = await app.prisma.service.findMany({
        orderBy: {
          name: 'asc',
        },
      });

      return services.map((service) => ({
        id: service.id,
        name: service.name,
        slug: service.slug,
        website: service.website,
        statusPage: service.statusPage,
        currentStatus: service.currentStatus,
        lastCheckedAt: service.lastCheckedAt?.toISOString() ?? null,
        lastResponseTime: service.lastResponseTime,
      }));
    }),
  );

  app.get('/services/:slug/status', async (request, reply) => {
    const params = paramsSchema.safeParse(request.params);
    if (!params.success) {
      return reply.code(400).send({ message: params.error.flatten() });
    }

    const service = await app.prisma.service.findUnique({
      where: { slug: params.data.slug },
    });

    if (!service) {
      return reply.code(404).send({ message: 'Service not found' });
    }

    const [checks24h, checks7d, checks30d] = await Promise.all([
      app.prisma.check.findMany({
        where: {
          serviceId: service.id,
          timestamp: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
        select: { success: true },
      }),
      app.prisma.check.findMany({
        where: {
          serviceId: service.id,
          timestamp: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
        select: { success: true },
      }),
      app.prisma.check.findMany({
        where: {
          serviceId: service.id,
          timestamp: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
        select: { success: true },
      }),
    ]);

    return {
      service: {
        id: service.id,
        name: service.name,
        slug: service.slug,
        website: service.website,
        statusPage: service.statusPage,
        currentStatus: service.currentStatus,
        lastCheckedAt: service.lastCheckedAt?.toISOString() ?? null,
        lastResponseTime: service.lastResponseTime,
      },
      uptime: {
        '24h': percentageFromChecks(checks24h),
        '7d': percentageFromChecks(checks7d),
        '30d': percentageFromChecks(checks30d),
      },
    };
  });

  app.get('/services/:slug/history', async (request, reply) => {
    const params = paramsSchema.safeParse(request.params);
    if (!params.success) {
      return reply.code(400).send({ message: params.error.flatten() });
    }

    const query = historyQuerySchema.safeParse(request.query);
    if (!query.success) {
      return reply.code(400).send({ message: query.error.flatten() });
    }

    const service = await app.prisma.service.findUnique({
      where: { slug: params.data.slug },
      select: { id: true, name: true, slug: true },
    });

    if (!service) {
      return reply.code(404).send({ message: 'Service not found' });
    }

    const checks = await app.prisma.check.findMany({
      where: {
        serviceId: service.id,
        timestamp: {
          gte: new Date(Date.now() - query.data.hours * 60 * 60 * 1000),
        },
      },
      orderBy: {
        timestamp: 'asc',
      },
      take: query.data.limit,
    });

    return {
      service,
      checks: checks.map((check) => ({
        id: check.id,
        serviceId: check.serviceId,
        timestamp: check.timestamp.toISOString(),
        responseTime: check.responseTime,
        httpStatus: check.httpStatus,
        success: check.success,
      })),
    };
  });
};
