'use client';

import React from 'react';
import Link from 'next/link';
import { Wallet, Menu, Sun, Moon } from 'lucide-react';
import { formatPeriodoLabel } from '@/lib/utils';
import { UserMenu } from './UserMenu';

interface SidebarMobileHeaderProps {
  pathname: string;
  periodo: string;
  onOpenMenu: () => void;
  theme?: string;
  setTheme: (t: string) => void;
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/finanzas-mes': 'Finanzas del Mes',
  '/planilla': 'Hoja de Control',
  '/gastos': 'Gastos & Compras',
  '/fijos-y-prestamos': 'Fijos y Préstamos',
  '/presupuesto-operativo': 'Dinero para Vivir',
  '/flujo-anual': 'Proyección Anual',
  '/simulador-prestamos': 'Simulador',
  '/perfil': 'Mi Perfil',
  '/configuracion': 'Configuración',
};

export function SidebarMobileHeader({
  pathname,
  periodo,
  onOpenMenu,
  theme,
  setTheme,
}: SidebarMobileHeaderProps) {
  const routeTitle = ROUTE_TITLES[pathname] || 'FinanzApp';
  const shortPeriod = formatPeriodoLabel(periodo);

  return (
    <header className="sticky top-0 z-40 w-full md:hidden border-b border-border/80 bg-card/90 backdrop-blur-md px-3.5 py-2.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          className="p-2 rounded-xl text-foreground hover:bg-muted transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link
          href="/"
          className="flex items-center gap-2 min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="w-7 h-7 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-2xs shrink-0">
            <Wallet className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <span className="font-semibold text-sm tracking-tight text-foreground block truncate leading-tight">
              {routeTitle}
            </span>
            <span className="text-[10px] text-muted-foreground capitalize tabular-nums block truncate leading-tight">
              {shortPeriod}
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <UserMenu popoverPosition="bottom" />

        <button
          type="button"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="relative inline-flex items-center justify-center w-8 h-8 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Cambiar tema"
          aria-label="Cambiar tema"
        >
          <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="w-4 h-4 absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </button>
      </div>
    </header>
  );
}
