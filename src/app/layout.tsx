import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OAuth Setup Guides',
  description:
    'Practical OAuth 2.0 setup guides, approval timelines, and common blockers for developers connecting third-party apps.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#f8fafc] text-slate-900">{children}</body>
    </html>
  );
}