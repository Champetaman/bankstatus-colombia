import { PrismaClient } from '@prisma/client';
import { DEFAULT_CHECK_TIMEOUT_MS, MONITORED_SERVICES } from '@bankstatus/config';

const prisma = new PrismaClient();

async function main() {
  for (const service of MONITORED_SERVICES) {
    await prisma.service.upsert({
      where: {
        slug: service.slug,
      },
      update: {
        name: service.name,
        website: service.website,
        statusPage: service.statusPage ?? null,
        checkUrl: service.checkUrl,
        expectedSubstring: service.expectedSubstring ?? null,
        timeoutMs: service.timeoutMs ?? DEFAULT_CHECK_TIMEOUT_MS,
      },
      create: {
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
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('Service catalog seeded');
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
