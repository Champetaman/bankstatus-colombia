import type { IncidentRecord } from '@bankstatus/types';

const severityClass = {
  minor: 'bg-amber-500/20 text-amber-500 ring-amber-500/40',
  major: 'bg-orange-500/20 text-orange-500 ring-orange-500/40',
  critical: 'bg-rose-500/20 text-rose-500 ring-rose-500/40',
};

function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleString();
}

export function IncidentTimeline({ incidents }: { incidents: IncidentRecord[] }) {
  if (!incidents.length) {
    return <p className="surface p-4 text-sm muted">No incidents recorded recently.</p>;
  }

  return (
    <div className="surface divide-y p-1">
      {incidents.map((incident) => (
        <article key={incident.id} className="p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <p className="font-medium">{incident.serviceName ?? incident.serviceId}</p>
            <span className={`rounded-full px-2 py-1 text-xs ring-1 ${severityClass[incident.severity]}`}>
              {incident.severity}
            </span>
          </div>
          <p className="text-sm">{incident.description}</p>
          <p className="mt-2 text-xs muted">
            Started: {formatTime(incident.startTime)}
            {incident.endTime ? ` • Resolved: ${formatTime(incident.endTime)}` : ' • Ongoing'}
          </p>
        </article>
      ))}
    </div>
  );
}
