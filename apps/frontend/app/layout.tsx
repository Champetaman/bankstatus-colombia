import type { Metadata } from 'next';
import { Sora } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { AppHeader } from '@/components/app-header';

const sora = Sora({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BankStatus Colombia',
  description: 'Live operational status monitoring for major Colombian financial services.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={sora.className}>
        <ThemeProvider>
          <AppHeader />
          <main className="mx-auto max-w-6xl px-4 py-6 md:py-8">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
