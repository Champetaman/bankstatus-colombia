'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { StatusBadge } from '@bankstatus/ui';
import type { ServiceSummary } from '@bankstatus/types';

function formatLatency(responseTime: number | null) {
  if (responseTime === null) {
    return 'N/A';
  }
  return `${responseTime} ms`;
}

function formatCheckedAt(lastCheckedAt: string | null) {
  if (!lastCheckedAt) {
    return 'Never';
  }
  return new Date(lastCheckedAt).toLocaleTimeString();
}

export function ServiceCard({ service }: { service: ServiceSummary }) {
  return (
    <Link href={`/services/${service.slug}`} className="surface block p-5 transition hover:-translate-y-0.5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-base font-semibold md:text-lg">{service.name}</p>
        <StatusBadge status={service.currentStatus} />
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="muted">Response time</p>
          <p className="mt-1 font-medium">{formatLatency(service.lastResponseTime)}</p>
        </div>
        <div>
          <p className="muted">Last checked</p>
          <p className="mt-1 font-medium">{formatCheckedAt(service.lastCheckedAt)}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1 text-xs muted">
        View service detail <ArrowUpRight className="h-3.5 w-3.5" />
      </div>
    </Link>
  );
}
