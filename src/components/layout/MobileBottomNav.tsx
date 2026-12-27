'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useFinanzas } from '@/context/FinanzasContext';
import {
  LayoutDashboard,
  CalendarRange,
  ShoppingBag,
  Landmark,
  Plus,
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/finanzas-mes', label: 'Finanzas', icon: CalendarRange },
  { href: '/gastos', label: 'Gastos', icon: ShoppingBag },
  { href: '/fijos-y-prestamos', label: 'Fijos', icon: Landmark },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const { openRecordModal } = useFinanzas();

  const renderItem = (item: (typeof navItems)[number]) => {
    const Icon = item.icon;
    const isActive = pathname === item.href;

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={isActive ? 'page' : undefined}
        className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-150 min-w-[58px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          isActive
            ? 'text-primary font-semibold'
            : 'text-muted-foreground hover:text-foreground active:scale-95'
        }`}
      >
        <div
          className={`p-1.5 rounded-xl transition-colors ${
            isActive ? 'bg-primary-soft text-primary' : ''
          }`}
        >
          <Icon className="w-4 h-4" aria-hidden="true" />
        </div>
        <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
      </Link>
    );
  };

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-md border-t border-border/80 px-3 py-1.5 pb-[max(0.55rem,env(safe-area-inset-bottom))] shadow-lg transition-all"
      aria-label="Navegación móvil inferior"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.slice(0, 2).map(renderItem)}

        {/* FAB Central Único en Móvil */}
        <div className="flex items-center justify-center px-1">
          <button
            type="button"
            onClick={() => openRecordModal('GASTO')}
            className="w-11 h-11 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-md shadow-primary/25 hover:opacity-95 active:scale-95 transition-transform -mt-4 border-2 border-background cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            title="Registrar nuevo movimiento"
            aria-label="Registrar nuevo movimiento"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {navItems.slice(2, 4).map(renderItem)}
      </div>
    </nav>
  );
}
