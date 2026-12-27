import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider, ThemedToaster } from '@/components/ThemeProvider';
import { AuthProvider } from '@/context/AuthContext';
import { FinanzasProvider } from '@/context/FinanzasContext';
import { AppShell } from '@/components/layout/AppShell';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'FinanzApp - Control Financiero Personal',
  description:
    'Gestión de finanzas personales, costos fijos, préstamos bancarios, facturación de tarjetas y flujo mensual.',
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
    <html
      lang="es"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem={true}
          disableTransitionOnChange
        >
          <AuthProvider>
            <FinanzasProvider>
              <AppShell>{children}</AppShell>
              <ThemedToaster />
            </FinanzasProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
