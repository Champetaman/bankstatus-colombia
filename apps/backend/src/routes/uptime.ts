import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { withCache } from '../lib/cache';

const uptimeQuerySchema = z.object({
  days: z.coerce.number().min(1).max(90).default(30),
  serviceSlug: z.string().optional(),
});

export const uptimeRoutes: FastifyPluginAsync = async (app) => {
  app.get('/uptime', async (request, reply) => {
    const query = uptimeQuerySchema.safeParse(request.query);
    if (!query.success) {
      return reply.code(400).send({ message: query.error.flatten() });
    }

    const cacheKey = `uptime:${query.data.days}:${query.data.serviceSlug ?? 'all'}`;
    return withCache(app, cacheKey, 60, async () => {
      let serviceFilter:
        | {
            id: string;
          }
        | undefined;
      if (query.data.serviceSlug) {
        const service = await app.prisma.service.findUnique({
          where: {
            slug: query.data.serviceSlug,
          },
          select: {
            id: true,
          },
        });
        if (!service) {
          return [];
        }
        serviceFilter = service;
      }

      const from = new Date(Date.now() - query.data.days * 24 * 60 * 60 * 1000);
      const rows = await app.prisma.uptimeDaily.findMany({
        where: {
          date: {
            gte: from,
          },
          ...(serviceFilter ? { serviceId: serviceFilter.id } : {}),
        },
        include: {
          service: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
        orderBy: [
          {
            date: 'asc',
          },
          {
            service: {
              name: 'asc',
            },
          },
        ],
      });

      return rows.map((row) => ({
        serviceId: row.serviceId,
        serviceName: row.service.name,
        serviceSlug: row.service.slug,
        date: row.date.toISOString().split('T')[0],
        uptimePercentage: row.uptimePercentage,
      }));
    });
  });
};
