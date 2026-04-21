import Link from 'next/link';
import { Activity } from 'lucide-react';
import { ThemeToggle } from './theme-toggle';

const navItems = [
  { href: '/', label: 'Dashboard' },
  { href: '/incidents', label: 'Incidents' },
  { href: '/uptime', label: 'Uptime' },
  { href: '/api-docs', label: 'API Docs' },
];

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-300/30 bg-white/70 backdrop-blur-md dark:border-slate-700/40 dark:bg-slate-950/50">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide">
          <Activity className="h-4 w-4 text-sky-500" />
          BankStatus Colombia
        </Link>
        <div className="flex items-center gap-2">
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 text-sm muted transition hover:bg-slate-200/50 hover:text-slate-900 dark:hover:bg-slate-800">
                {item.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
