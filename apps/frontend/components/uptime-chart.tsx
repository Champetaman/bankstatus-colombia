'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface UptimePoint {
  date: string;
  uptimePercentage: number;
}

export function UptimeChart({ data }: { data: UptimePoint[] }) {
  if (!data.length) {
    return <p className="surface p-4 text-sm muted">Not enough uptime history yet.</p>;
  }

  return (
    <div className="surface h-64 p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.25)" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis domain={[90, 100]} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Line type="monotone" dataKey="uptimePercentage" stroke="#0ea5e9" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
