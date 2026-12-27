'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useFinanzas } from '@/context/FinanzasContext';
import { useTheme } from 'next-themes';
import { Plus } from 'lucide-react';
import { SidebarBrandHeader } from './SidebarBrandHeader';
import { SidebarNavLinks } from './SidebarNavLinks';
import { SidebarPeriodSelector } from './SidebarPeriodSelector';
import { SidebarMobileHeader } from './SidebarMobileHeader';
import { SidebarFooter } from './SidebarFooter';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  autoCollapsePlanilla: boolean;
  onToggleAutoCollapsePlanilla: () => void;
  isPlanillaRoute: boolean;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  autoCollapsePlanilla,
  onToggleAutoCollapsePlanilla,
  isPlanillaRoute,
}: SidebarProps) {
  const pathname = usePathname();
  const {
    periodo,
    irMesAnterior,
    irMesSiguiente,
    puedeIrMesAnterior,
    prefetchMesAnterior,
    prefetchMesSiguiente,
    openRecordModal,
  } = useFinanzas();
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const mesActual = parseInt(periodo.split('-')[1], 10);
  const esMesEspecial = mesActual === 7 || mesActual === 12 || mesActual === 3;
  const labelEspecial =
    mesActual === 7 || mesActual === 12
      ? 'Gratificación'
      : mesActual === 3
        ? 'Utilidades'
        : '';

  const handleLinkClick = () => setMobileOpen(false);
  const toggleTheme = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');

  const renderContent = (isCompact: boolean) => (
    <div
      className={`flex flex-col h-full justify-between overflow-y-auto ${
        isCompact ? 'px-2.5 py-4' : 'p-4'
      }`}
    >
      <div className="space-y-4">
        <SidebarBrandHeader
          compact={isCompact}
          onLinkClick={handleLinkClick}
          onToggleCollapse={onToggleCollapse}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            openRecordModal('GASTO');
          }}
          title="Nuevo Registro (atajo: N)"
          aria-label="Nuevo Registro"
          className={`btn-primary ${
            isCompact ? 'w-10 h-10 mx-auto justify-center' : 'w-full justify-between px-3 py-2.5'
          }`}
        >
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 stroke-[2.5] shrink-0" />
            {!isCompact && <span>Nuevo Registro</span>}
          </div>
          {!isCompact && (
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] bg-primary-foreground/15 text-primary-foreground rounded-md font-mono font-medium">
              N
            </kbd>
          )}
        </button>

        <SidebarPeriodSelector
          periodo={periodo}
          puedeIrMesAnterior={puedeIrMesAnterior}
          irMesAnterior={irMesAnterior}
          irMesSiguiente={irMesSiguiente}
          prefetchMesAnterior={prefetchMesAnterior}
          prefetchMesSiguiente={prefetchMesSiguiente}
          esMesEspecial={esMesEspecial}
          labelEspecial={labelEspecial}
          collapsed={isCompact}
        />

        <SidebarNavLinks pathname={pathname} onLinkClick={handleLinkClick} collapsed={isCompact} />
      </div>

      <SidebarFooter
        compact={isCompact}
        isPlanillaRoute={isPlanillaRoute}
        autoCollapsePlanilla={autoCollapsePlanilla}
        onToggleAutoCollapsePlanilla={onToggleAutoCollapsePlanilla}
        onToggleTheme={toggleTheme}
      />
    </div>
  );

  return (
    <>
      <SidebarMobileHeader
        pathname={pathname}
        periodo={periodo}
        onOpenMenu={() => setMobileOpen(true)}
        theme={resolvedTheme}
        setTheme={setTheme}
      />

      <aside
        aria-label="Barra lateral de navegación"
        className={`hidden md:fixed md:inset-y-0 md:left-0 md:flex md:flex-col border-r border-border/80 bg-card/95 backdrop-blur-md z-30 transition-[width] duration-200 ease-out ${
          collapsed ? 'md:w-[72px]' : 'md:w-60'
        }`}
      >
        {renderContent(collapsed)}
      </aside>

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          className="fixed inset-0 z-50 md:hidden flex"
        >
          <div
            className="fixed inset-0 bg-foreground/25 dark:bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex flex-col w-64 max-w-[82vw] bg-card border-r border-border h-full shadow-xl z-10 animate-in slide-in-from-left">
            {renderContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
