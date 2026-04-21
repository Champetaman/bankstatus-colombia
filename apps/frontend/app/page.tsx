'use client';

import useSWR from 'swr';
import type { IncidentRecord, ServiceSummary } from '@bankstatus/types';
import { ServiceCard } from '@/components/service-card';
import { SkeletonCard } from '@/components/skeleton-card';
import { IncidentTimeline } from '@/components/incident-timeline';
import { fetcher } from '@/lib/api';

function countByStatus(services: ServiceSummary[]) {
  return {
    operational: services.filter((service) => service.currentStatus === 'OPERATIONAL').length,
    degraded: services.filter((service) => service.currentStatus === 'DEGRADED').length,
    outage: services.filter((service) => service.currentStatus === 'OUTAGE').length,
    unknown: services.filter((service) => service.currentStatus === 'UNKNOWN').length,
  };
}

export default function DashboardPage() {
  const { data: services, isLoading: servicesLoading, error: servicesError } = useSWR<ServiceSummary[]>(
    '/services',
    fetcher,
    {
      refreshInterval: 30000,
      revalidateOnFocus: true,
    },
  );
  const { data: incidents, isLoading: incidentsLoading } = useSWR<IncidentRecord[]>(
    '/incidents?limit=8',
    fetcher,
    {
      refreshInterval: 60000,
      revalidateOnFocus: true,
    },
  );

  const summary = countByStatus(services ?? []);

  return (
    <section className="space-y-6">
      <div className="surface p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-sky-500">Live System Health</p>
        <h1 className="mt-2 text-2xl font-semibold md:text-3xl">Status Dashboard</h1>
        <p className="mt-2 text-sm muted">
          Synthetic checks execute every 60 seconds and dashboard data refreshes every 30 seconds.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3">
            <p className="muted">Operational</p>
            <p className="mt-1 text-xl font-semibold">{summary.operational}</p>
          </div>
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3">
            <p className="muted">Degraded</p>
            <p className="mt-1 text-xl font-semibold">{summary.degraded}</p>
          </div>
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3">
            <p className="muted">Outage</p>
            <p className="mt-1 text-xl font-semibold">{summary.outage}</p>
          </div>
          <div className="rounded-xl border border-slate-400/20 bg-slate-400/10 p-3">
            <p className="muted">Unknown</p>
            <p className="mt-1 text-xl font-semibold">{summary.unknown}</p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Services</h2>
        {servicesError ? (
          <div className="surface p-4 text-sm text-rose-500">Unable to load service status.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {servicesLoading && [...Array.from({ length: 6 })].map((_, index) => <SkeletonCard key={index} />)}
            {!servicesLoading && services?.map((service) => <ServiceCard key={service.id} service={service} />)}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Incident Timeline</h2>
        {incidentsLoading ? (
          <div className="surface p-4 text-sm muted">Loading incidents...</div>
        ) : (
          <IncidentTimeline incidents={incidents ?? []} />
        )}
      </div>
    </section>
  );
}
