export type ServiceStatus = 'OPERATIONAL' | 'DEGRADED' | 'OUTAGE' | 'UNKNOWN';

export interface ServiceSummary {
  id: string;
  name: string;
  slug: string;
  website: string;
  statusPage: string | null;
  currentStatus: ServiceStatus;
  lastCheckedAt: string | null;
  lastResponseTime: number | null;
}

export interface CheckRecord {
  id: string;
  serviceId: string;
  timestamp: string;
  responseTime: number | null;
  httpStatus: number | null;
  success: boolean;
}

export interface IncidentRecord {
  id: string;
  serviceId: string;
  serviceName?: string;
  startTime: string;
  endTime: string | null;
  severity: 'minor' | 'major' | 'critical';
  description: string;
}

export interface UptimeWindow {
  serviceSlug: string;
  serviceName: string;
  period: '24h' | '7d' | '30d';
  uptimePercentage: number | null;
}

export interface ApiError {
  message: string;
}
