import type { Metadata } from 'next';
import Link from 'next/link';
import { resetDemo } from './actions';
import AiModeBadge from '@/components/AiModeBadge';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bayou Realty Desk — AI lead-to-close demo',
  description: 'AI lead qualification, a CRM pipeline and transaction coordination for a fictional New Orleans brokerage.',
};

const NAV = [
  { href: '/leads', label: 'Leads' },
  { href: '/pipeline', label: 'Pipeline' },
  { href: '/transaction', label: 'Transaction' },
  { href: '/settings', label: 'Settings' },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-bold">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-bayou-600 text-sm text-white">BR</span>
              <span>Bayou Realty Desk</span>
            </Link>
            <nav className="flex flex-wrap gap-1 text-sm">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="rounded-md px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-100 hover:text-ink">
                  {n.label}
                </Link>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-3">
              <AiModeBadge />
              <form action={resetDemo}>
                <button type="submit" className="btn-ghost py-1.5 text-xs" title="Clear everything you added or changed in this browser">
                  Reset demo
                </button>
              </form>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-slate-500">
          Fictional brokerage and synthetic data. Your changes are stored in a cookie in this browser only, for 14 days or until you press Reset demo.
        </footer>
      </body>
    </html>
  );
}
