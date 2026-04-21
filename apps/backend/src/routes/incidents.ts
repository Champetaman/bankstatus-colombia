import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { withCache } from '../lib/cache';

const incidentsQuerySchema = z.object({
  limit: z.coerce.number().min(1).max(200).default(50),
  serviceSlug: z.string().optional(),
  openOnly: z.coerce.boolean().default(false),
});

export const incidentRoutes: FastifyPluginAsync = async (app) => {
  app.get('/incidents', async (request, reply) => {
    const query = incidentsQuerySchema.safeParse(request.query);
    if (!query.success) {
      return reply.code(400).send({ message: query.error.flatten() });
    }

    const cacheKey = `incidents:list:${query.data.limit}:${query.data.serviceSlug ?? 'all'}:${query.data.openOnly}`;
    return withCache(app, cacheKey, 20, async () => {
      let serviceId: string | undefined;
      if (query.data.serviceSlug) {
        const service = await app.prisma.service.findUnique({
          where: { slug: query.data.serviceSlug },
          select: { id: true },
        });
        if (!service) {
          return [];
        }
        serviceId = service.id;
      }

      const incidents = await app.prisma.incident.findMany({
        where: {
          serviceId,
          ...(query.data.openOnly ? { endTime: null } : {}),
        },
        include: {
          service: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
        orderBy: {
          startTime: 'desc',
        },
        take: query.data.limit,
      });

      return incidents.map((incident) => ({
        id: incident.id,
        serviceId: incident.serviceId,
        serviceName: incident.service.name,
        serviceSlug: incident.service.slug,
        startTime: incident.startTime.toISOString(),
        endTime: incident.endTime?.toISOString() ?? null,
        severity: incident.severity,
        description: incident.description,
      }));
    });
  });
};
