'use client';

import useSWR from 'swr';
import type { IncidentRecord } from '@bankstatus/types';
import { fetcher } from '@/lib/api';
import { IncidentTimeline } from '@/components/incident-timeline';

export default function IncidentsPage() {
  const { data, isLoading, error } = useSWR<IncidentRecord[]>('/incidents?limit=100', fetcher, {
    refreshInterval: 60000,
  });

  return (
    <section className="space-y-4">
      <div className="surface p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-sky-500">Incident History</p>
        <h1 className="mt-2 text-2xl font-semibold">All Incidents</h1>
        <p className="mt-2 text-sm muted">Major, critical, and minor disruptions tracked by synthetic checks.</p>
      </div>

      {isLoading && <div className="surface p-4 text-sm muted">Loading incidents...</div>}
      {error && <div className="surface p-4 text-sm text-rose-500">Unable to load incident history.</div>}
      {!isLoading && !error && <IncidentTimeline incidents={data ?? []} />}
    </section>
  );
}
