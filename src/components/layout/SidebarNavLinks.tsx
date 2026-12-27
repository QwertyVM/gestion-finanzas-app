'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  CalendarRange,
  ShoppingBag,
  Landmark,
  CalendarDays,
  Calculator,
  Settings,
  UserCheck,
  Gauge,
  Table2,
} from 'lucide-react';

interface SidebarNavLinksProps {
  pathname: string;
  onLinkClick: () => void;
  collapsed?: boolean;
}

const navSections = [
  {
    title: 'Operación',
    links: [
      { href: '/', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/finanzas-mes', label: 'Finanzas del Mes', icon: CalendarRange },
      { href: '/planilla', label: 'Hoja de Control', icon: Table2 },
      { href: '/gastos', label: 'Gastos & Compras', icon: ShoppingBag },
      { href: '/fijos-y-prestamos', label: 'Fijos y Préstamos', icon: Landmark },
    ],
  },
  {
    title: 'Planificación',
    links: [
      { href: '/presupuesto-operativo', label: 'Dinero para Vivir', icon: Gauge },
      { href: '/flujo-anual', label: 'Proyección Anual', icon: CalendarDays },
      { href: '/simulador-prestamos', label: 'Simulador Préstamos', icon: Calculator },
    ],
  },
  {
    title: 'Ajustes',
    links: [
      { href: '/perfil', label: 'Mi Perfil', icon: UserCheck },
      { href: '/configuracion', label: 'Configuración', icon: Settings },
    ],
  },
];

export function SidebarNavLinks({
  pathname,
  onLinkClick,
  collapsed = false,
}: SidebarNavLinksProps) {
  return (
    <nav className={collapsed ? 'space-y-3' : 'space-y-4'} aria-label="Navegación principal">
      {navSections.map((section, idx) => (
        <div key={section.title} className="space-y-0.5">
          {collapsed ? (
            idx > 0 && <div className="h-px bg-border/70 mx-2 my-2" aria-hidden="true" />
          ) : (
            <div className="px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase text-muted-foreground">
              {section.title}
            </div>
          )}

          <div className="space-y-0.5">
            {section.links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onLinkClick}
                  title={collapsed ? link.label : undefined}
                  aria-label={link.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex items-center rounded-xl text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    collapsed
                      ? 'justify-center w-10 h-10 mx-auto'
                      : 'gap-2.5 px-2.5 py-2'
                  } ${
                    isActive
                      ? 'bg-primary-soft text-primary-soft-foreground font-semibold shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/70 font-medium'
                  }`}
                >
                  {isActive && !collapsed && (
                    <span
                      className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r-full bg-primary"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-primary' : 'text-muted-foreground'
                    }`}
                    aria-hidden="true"
                  />
                  {!collapsed && <span className="truncate">{link.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
