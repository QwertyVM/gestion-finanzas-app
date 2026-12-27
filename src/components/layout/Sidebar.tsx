'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useFinanzas } from '@/context/FinanzasContext';
import { useTheme } from 'next-themes';
import {
  Wallet,
  X,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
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
    usuarioActual,
    cerrarSesion,
  } = useFinanzas();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const mesActual = parseInt(periodo.split('-')[1], 10);
  const esMesEspecial = mesActual === 7 || mesActual === 12 || mesActual === 3;
  const labelEspecial =
    mesActual === 7 || mesActual === 12
      ? 'Gratificación'
      : mesActual === 3
        ? 'Utilidades'
        : '';

  const handleLinkClick = () => setMobileOpen(false);
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  const renderContent = (isCompact: boolean) => (
    <div
      className={`flex flex-col h-full justify-between overflow-y-auto ${
        isCompact ? 'px-2.5 py-4' : 'p-4'
      }`}
    >
      <div className="space-y-4">
        <div
          className={`flex items-center pt-0.5 ${
            isCompact ? 'flex-col gap-2.5' : 'justify-between px-1.5'
          }`}
        >
          <Link
            href="/"
            onClick={handleLinkClick}
            className="flex items-center gap-2.5 group"
            title="FinanzApp — Inicio"
          >
            <div className="w-8 h-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            {!isCompact && (
              <div>
                <span className="font-semibold text-sm tracking-tight text-foreground block leading-none">
                  Finanzas
                </span>
                <span className="text-[11px] text-muted-foreground font-normal">
                  Control Personal
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden md:inline-flex p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
            title={isCompact ? 'Expandir barra lateral ([)' : 'Colapsar barra lateral ([)'}
            aria-label={isCompact ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
          >
            {isCompact ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
            aria-label="Cerrar menú"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            openRecordModal('GASTO');
          }}
          title="Nuevo Registro (atajo: N)"
          aria-label="Nuevo Registro"
          className={`flex items-center rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-xs hover:opacity-95 active:scale-98 transition cursor-pointer ${
            isCompact ? 'w-10 h-10 mx-auto justify-center' : 'w-full justify-between px-3 py-2.5'
          }`}
        >
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 stroke-[2.5] shrink-0" />
            {!isCompact && <span>Nuevo Registro</span>}
          </div>
          {!isCompact && (
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] bg-white/20 dark:bg-black/20 rounded-md font-mono font-medium">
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
        onOpenMenu={() => setMobileOpen(true)}
        usuarioActual={usuarioActual}
        cerrarSesion={cerrarSesion}
        theme={theme}
        setTheme={setTheme}
      />

      <aside
        className={`hidden md:fixed md:inset-y-0 md:left-0 md:flex md:flex-col border-r border-border/75 bg-card/90 backdrop-blur-md z-30 transition-[width] duration-200 ease-out ${
          collapsed ? 'md:w-[72px]' : 'md:w-60'
        }`}
      >
        {renderContent(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex flex-col w-64 max-w-[82vw] bg-card border-r border-border h-full shadow-xl z-10 animate-in slide-in-from-left duration-200">
            {renderContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
