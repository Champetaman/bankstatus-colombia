export interface ServiceSeedConfig {
  name: string;
  slug: string;
  website: string;
  statusPage?: string;
  checkUrl: string;
  expectedSubstring?: string;
  timeoutMs?: number;
}

export const DEFAULT_CHECK_TIMEOUT_MS = 4500;
export const DEGRADED_LATENCY_MS = 1500;
export const MONITOR_INTERVAL_SECONDS = 60;

export const MONITORED_SERVICES: ServiceSeedConfig[] = [
  {
    name: 'Bancolombia',
    slug: 'bancolombia',
    website: 'https://www.bancolombia.com',
    statusPage: 'https://www.bancolombia.com',
    checkUrl: 'https://www.bancolombia.com',
    expectedSubstring: 'Bancolombia',
  },
  {
    name: 'Davivienda',
    slug: 'davivienda',
    website: 'https://www.davivienda.com',
    statusPage: 'https://www.davivienda.com',
    checkUrl: 'https://www.davivienda.com',
    expectedSubstring: 'Davivienda',
  },
  {
    name: 'BBVA Colombia',
    slug: 'bbva-colombia',
    website: 'https://www.bbva.com.co',
    statusPage: 'https://www.bbva.com.co',
    checkUrl: 'https://www.bbva.com.co',
    expectedSubstring: 'BBVA',
  },
  {
    name: 'Banco de Bogotá',
    slug: 'banco-de-bogota',
    website: 'https://www.bancodebogota.com',
    statusPage: 'https://www.bancodebogota.com',
    checkUrl: 'https://www.bancodebogota.com',
    expectedSubstring: 'Bogotá',
  },
  {
    name: 'Nequi',
    slug: 'nequi',
    website: 'https://www.nequi.com.co',
    statusPage: 'https://www.nequi.com.co',
    checkUrl: 'https://www.nequi.com.co',
    expectedSubstring: 'Nequi',
  },
  {
    name: 'Daviplata',
    slug: 'daviplata',
    website: 'https://daviplata.com',
    statusPage: 'https://daviplata.com',
    checkUrl: 'https://daviplata.com',
    expectedSubstring: 'Daviplata',
  },
  {
    name: 'PSE',
    slug: 'pse',
    website: 'https://www.pse.com.co',
    statusPage: 'https://www.pse.com.co',
    checkUrl: 'https://www.pse.com.co',
    expectedSubstring: 'PSE',
  },
  {
    name: 'ACH Colombia',
    slug: 'ach-colombia',
    website: 'https://www.achcolombia.com.co',
    statusPage: 'https://www.achcolombia.com.co',
    checkUrl: 'https://www.achcolombia.com.co',
    expectedSubstring: 'ACH',
  },
];
