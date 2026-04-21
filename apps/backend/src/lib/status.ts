import type { Check, ServiceStatus } from '@prisma/client';
import { DEGRADED_LATENCY_MS } from '@bankstatus/config';

export function evaluateServiceStatus(recentChecks: Array<Pick<Check, 'success' | 'responseTime'>>): ServiceStatus {
  if (recentChecks.length < 3) {
    return 'UNKNOWN';
  }

  const failures = recentChecks.filter((check) => !check.success).length;
  const slowSuccesses = recentChecks.filter(
    (check) => check.success && (check.responseTime ?? Number.MAX_SAFE_INTEGER) > DEGRADED_LATENCY_MS,
  ).length;

  if (failures >= 3) {
    return 'OUTAGE';
  }

  if (failures > 0 || slowSuccesses >= 2) {
    return 'DEGRADED';
  }

  return 'OPERATIONAL';
}

export function percentageFromChecks(recentChecks: Array<Pick<Check, 'success'>>): number | null {
  if (!recentChecks.length) {
    return null;
  }

  const successful = recentChecks.filter((check) => check.success).length;
  return Number(((successful / recentChecks.length) * 100).toFixed(2));
}
