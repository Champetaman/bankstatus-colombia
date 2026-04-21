'use client';

import useSWR from 'swr';
import { useParams } from 'next/navigation';
import { StatusBadge } from '@bankstatus/ui';
import type { IncidentRecord, ServiceSummary } from '@bankstatus/types';
import { fetcher } from '@/lib/api';
import { IncidentTimeline } from '@/components/incident-timeline';
import { ServiceHistoryChart } from '@/components/service-history-chart';

interface ServiceStatusPayload {
  service: ServiceSummary;
  uptime: {
    '24h': number | null;
    '7d': number | null;
    '30d': number | null;
  };
}

interface ServiceHistoryPayload {
  checks: Array<{
    id: string;
    timestamp: string;
    responseTime: number | null;
    success: boolean;
  }>;
}

function formatPercent(value: number | null) {
  if (value === null) {
    return 'N/A';
  }
  return `${value.toFixed(2)}%`;
}

export default function ServiceDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { data: statusData, isLoading: loadingStatus } = useSWR<ServiceStatusPayload>(
    `/services/${slug}/status`,
    fetcher,
    {
      refreshInterval: 30000,
      revalidateOnFocus: true,
    },
  );
  const { data: historyData, isLoading: loadingHistory } = useSWR<ServiceHistoryPayload>(
    `/services/${slug}/history?hours=168&limit=1200`,
    fetcher,
    {
      refreshInterval: 30000,
      revalidateOnFocus: false,
    },
  );
  const { data: incidents } = useSWR<IncidentRecord[]>(`/incidents?serviceSlug=${slug}&limit=20`, fetcher, {
    refreshInterval: 60000,
  });

  if (loadingStatus || !statusData) {
    return <div className="surface p-4 text-sm muted">Loading service data...</div>;
  }

  return (
    <section className="space-y-6">
      <div className="surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-sky-500">Service Detail</p>
            <h1 className="mt-2 text-2xl font-semibold">{statusData.service.name}</h1>
          </div>
          <StatusBadge status={statusData.service.currentStatus} />
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 text-sm md:grid-cols-4">
          <div className="surface p-3">
            <p className="muted">24h Uptime</p>
            <p className="mt-1 text-xl font-semibold">{formatPercent(statusData.uptime['24h'])}</p>
          </div>
          <div className="surface p-3">
            <p className="muted">7d Uptime</p>
            <p className="mt-1 text-xl font-semibold">{formatPercent(statusData.uptime['7d'])}</p>
          </div>
          <div className="surface p-3">
            <p className="muted">30d Uptime</p>
            <p className="mt-1 text-xl font-semibold">{formatPercent(statusData.uptime['30d'])}</p>
          </div>
          <div className="surface p-3">
            <p className="muted">Last Response</p>
            <p className="mt-1 text-xl font-semibold">
              {statusData.service.lastResponseTime !== null ? `${statusData.service.lastResponseTime} ms` : 'N/A'}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs muted">
          <span>
            Last checked:{' '}
            {statusData.service.lastCheckedAt ? new Date(statusData.service.lastCheckedAt).toLocaleString() : 'Never'}
          </span>
          <a href={statusData.service.website} target="_blank" rel="noreferrer" className="text-sky-500 hover:underline">
            Visit official site
          </a>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Historical Status Graph (7 days)</h2>
        {loadingHistory ? (
          <div className="surface p-4 text-sm muted">Loading history...</div>
        ) : (
          <ServiceHistoryChart points={historyData?.checks ?? []} />
        )}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Incident Timeline</h2>
        <IncidentTimeline incidents={incidents ?? []} />
      </div>
    </section>
  );
}
