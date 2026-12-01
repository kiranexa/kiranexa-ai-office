import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { AppShell } from '@/components/AppShell';
import { SimulationProvider } from '@/components/SimulationProvider';

export const metadata: Metadata = {
  title: 'Kiranexa AI Office - Your Virtual AI Workforce',
  description: 'Simulasi kantor virtual 2D Kiranexa Tech Solution: 10 karyawan virtual, tugas simulasi, dan activity log.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

const themeScript = `try{var s=JSON.parse(localStorage.getItem('kiranexa-ai-office:v1')||'null');var t=(s&&s.settings&&s.settings.theme)||'dark';if(t==='dark')document.documentElement.classList.add('dark');}catch(e){document.documentElement.classList.add('dark');}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <SimulationProvider>
          <AppShell>{children}</AppShell>
        </SimulationProvider>
      </body>
    </html>
  );
}
