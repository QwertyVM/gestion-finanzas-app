import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthProvider } from '@/context/AuthContext';
import { FinanzasProvider } from '@/context/FinanzasContext';
import { AppShell } from '@/components/layout/AppShell';
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'FinanzApp - Control Financiero Personal',
  description: 'Gestión de finanzas personales, costos fijos, préstamos bancarios, facturación de tarjetas y flujo mensual.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AuthProvider>
            <FinanzasProvider>
              <AppShell>{children}</AppShell>
              <Toaster richColors position="top-right" />
            </FinanzasProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
