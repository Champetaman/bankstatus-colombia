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

interface HistoryPoint {
  timestamp: string;
  responseTime: number | null;
  success: boolean;
}

export function ServiceHistoryChart({ points }: { points: HistoryPoint[] }) {
  const chartData = points.map((point) => ({
    ...point,
    timeLabel: new Date(point.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    value: point.responseTime ?? 0,
  }));

  if (!chartData.length) {
    return <p className="surface p-4 text-sm muted">No historical checks available yet.</p>;
  }

  return (
    <div className="surface h-72 p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.25)" />
          <XAxis dataKey="timeLabel" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip
            formatter={(value: number, _name, context) => [`${value} ms`, context.payload.success ? 'Success' : 'Failure']}
          />
          <Line type="monotone" dataKey="value" stroke="#22c55e" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
