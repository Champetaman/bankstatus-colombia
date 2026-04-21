import { API_URL } from '@/lib/api';

const endpoints = [
  { method: 'GET', path: '/services', description: 'List monitored services and current state.' },
  { method: 'GET', path: '/services/:slug/status', description: 'Current status + uptime windows for one service.' },
  { method: 'GET', path: '/services/:slug/history', description: 'Historical synthetic checks per service.' },
  { method: 'GET', path: '/incidents', description: 'Incident timeline across all services.' },
  { method: 'GET', path: '/uptime', description: 'Daily uptime percentages per service.' },
  { method: 'GET', path: '/health', description: 'Backend health check endpoint.' },
];

export default function ApiDocsPage() {
  return (
    <section className="space-y-4">
      <div className="surface p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-sky-500">API Documentation</p>
        <h1 className="mt-2 text-2xl font-semibold">Public REST API</h1>
        <p className="mt-2 text-sm muted">
          Interactive OpenAPI docs are available via backend Swagger UI.
        </p>
        <div className="mt-3">
          <a href={`${API_URL}/docs`} target="_blank" rel="noreferrer" className="text-sm text-sky-500 hover:underline">
            Open Swagger UI
          </a>
        </div>
      </div>

      <div className="surface overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100/70 text-left dark:bg-slate-900/60">
            <tr>
              <th className="px-4 py-3 font-medium">Method</th>
              <th className="px-4 py-3 font-medium">Path</th>
              <th className="px-4 py-3 font-medium">Description</th>
            </tr>
          </thead>
          <tbody>
            {endpoints.map((endpoint) => (
              <tr key={endpoint.path} className="border-t border-slate-200/50 dark:border-slate-800">
                <td className="px-4 py-3 text-sky-500">{endpoint.method}</td>
                <td className="px-4 py-3 font-mono">{endpoint.path}</td>
                <td className="px-4 py-3">{endpoint.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
