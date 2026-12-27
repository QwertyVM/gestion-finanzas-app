'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { FloatingSumBar } from '../common/FloatingSumBar';
import { DynamicRecordModal } from '../modals/DynamicRecordModal';
import { MobileBottomNav } from './MobileBottomNav';
import { useSidebarState } from './hooks/useSidebarState';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';
  const sidebarState = useSidebarState(pathname);

  if (isLoginPage) {
    return (
      <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20 selection:text-foreground">
        <main id="main-content" className="min-h-screen flex items-center justify-center p-4">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20 selection:text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-3 focus:py-2 focus:rounded-xl focus:bg-primary focus:text-primary-foreground focus:text-xs focus:font-semibold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Saltar al contenido principal
      </a>

      {/* Barra Lateral Navegación Desktop + Header Móvil */}
      <Sidebar
        collapsed={sidebarState.effectiveCollapsed}
        onToggleCollapse={sidebarState.toggleCollapsed}
        autoCollapsePlanilla={sidebarState.autoCollapsePlanilla}
        onToggleAutoCollapsePlanilla={sidebarState.toggleAutoCollapsePlanilla}
        isPlanillaRoute={sidebarState.isPlanillaRoute}
      />

      {/* Contenedor Principal sincronizado con ancho del Sidebar */}
      <div
        className={`flex flex-col min-h-screen transition-[padding] duration-200 ease-out min-w-0 ${
          sidebarState.effectiveCollapsed ? 'md:pl-[72px]' : 'md:pl-60'
        }`}
      >
        <main
          id="main-content"
          className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 md:pb-28 min-w-0 ${
            pathname === '/planilla' ? 'max-w-[1680px]' : 'max-w-7xl'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Barra de Sumatoria Flotante Global */}
      <FloatingSumBar />

      {/* Barra de Navegación Inferior Móvil */}
      <MobileBottomNav />

      {/* Modal Dinámico Global */}
      <DynamicRecordModal />
    </div>
  );
}
