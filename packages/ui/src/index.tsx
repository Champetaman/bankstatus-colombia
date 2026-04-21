import React from 'react';
import type { ServiceStatus } from '@bankstatus/types';

const STATUS_CLASS: Record<ServiceStatus, string> = {
  OPERATIONAL: 'bg-emerald-500/15 text-emerald-500 ring-1 ring-emerald-500/30',
  DEGRADED: 'bg-amber-500/15 text-amber-500 ring-1 ring-amber-500/30',
  OUTAGE: 'bg-rose-500/15 text-rose-500 ring-1 ring-rose-500/30',
  UNKNOWN: 'bg-slate-500/15 text-slate-500 ring-1 ring-slate-500/30',
};

const STATUS_LABEL: Record<ServiceStatus, string> = {
  OPERATIONAL: 'Operational',
  DEGRADED: 'Degraded',
  OUTAGE: 'Outage',
  UNKNOWN: 'Unknown',
};

export function StatusBadge({ status }: { status: ServiceStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_CLASS[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}
