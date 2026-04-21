'use client';

import { useMemo, useState } from 'react';
import useSWR from 'swr';
import { UptimeChart } from '@/components/uptime-chart';
import { fetcher } from '@/lib/api';

interface UptimeRecord {
  serviceId: string;
  serviceName: string;
  serviceSlug: string;
  date: string;
  uptimePercentage: number;
}

export default function UptimePage() {
  const { data, isLoading, error } = useSWR<UptimeRecord[]>('/uptime?days=30', fetcher, {
    refreshInterval: 60000,
  });

  const services = useMemo(() => {
    const map = new Map<string, string>();
    (data ?? []).forEach((row) => map.set(row.serviceSlug, row.serviceName));
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [data]);

  const [selectedService, setSelectedService] = useState<string | null>(null);

  const activeSlug = selectedService ?? services[0]?.slug ?? null;
  const chartData = useMemo(
    () => (data ?? []).filter((row) => row.serviceSlug === activeSlug),
    [activeSlug, data],
  );

  return (
    <section className="space-y-4">
      <div className="surface p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-sky-500">Uptime Statistics</p>
        <h1 className="mt-2 text-2xl font-semibold">Daily Uptime (Last 30 Days)</h1>
        <p className="mt-2 text-sm muted">Aggregated from all synthetic checks captured by the worker.</p>
      </div>

      {isLoading && <div className="surface p-4 text-sm muted">Loading uptime statistics...</div>}
      {error && <div className="surface p-4 text-sm text-rose-500">Unable to load uptime statistics.</div>}

      {!isLoading && !error && (
        <>
          <div className="flex flex-wrap gap-2">
            {services.map((service) => (
              <button
                key={service.slug}
                type="button"
                onClick={() => setSelectedService(service.slug)}
                className={`rounded-xl border px-3 py-1.5 text-sm transition ${
                  activeSlug === service.slug
                    ? 'border-sky-500/60 bg-sky-500/15 text-sky-500'
                    : 'border-slate-300/50 hover:border-slate-500/40 dark:border-slate-700'
                }`}
              >
                {service.name}
              </button>
            ))}
          </div>

          <UptimeChart
            data={chartData.map((row) => ({
              date: row.date,
              uptimePercentage: row.uptimePercentage,
            }))}
          />

          <div className="surface overflow-hidden">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-100/70 text-left dark:bg-slate-900/60">
                <tr>
                  <th className="px-4 py-3 font-medium">Service</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Uptime</th>
                </tr>
              </thead>
              <tbody>
                {(data ?? []).map((row) => (
                  <tr key={`${row.serviceId}-${row.date}`} className="border-t border-slate-200/50 dark:border-slate-800">
                    <td className="px-4 py-3">{row.serviceName}</td>
                    <td className="px-4 py-3">{row.date}</td>
                    <td className="px-4 py-3">{row.uptimePercentage.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
