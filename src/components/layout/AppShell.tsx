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
        <main className="min-h-screen flex items-center justify-center p-4">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/20 selection:text-foreground">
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
          className={`flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-7 pb-24 md:pb-28 min-w-0 ${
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
