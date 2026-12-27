'use client';

import React from 'react';
import { Clock, Sparkles, CheckCircle2, LayoutGrid } from 'lucide-react';

export type EstadoFiltroEgreso = 'PENDIENTE' | 'ADELANTADO' | 'PAGADO' | 'TODOS';

interface EgresosFiltroPillsProps {
  filtroEstado: EstadoFiltroEgreso;
  onSelectFiltroEstado: (f: EstadoFiltroEgreso) => void;
  conteoPendiente: number;
  conteoAdelantado: number;
  conteoPagado: number;
  conteoTotal: number;
}

export function EgresosFiltroPills({
  filtroEstado,
  onSelectFiltroEstado,
  conteoPendiente,
  conteoAdelantado,
  conteoPagado,
  conteoTotal,
}: EgresosFiltroPillsProps) {
  const pills: Array<{
    id: EstadoFiltroEgreso;
    label: string;
    count: number;
    icon: React.ReactNode;
    activeBadgeClass: string;
  }> = [
    {
      id: 'PENDIENTE',
      label: 'Pendientes',
      count: conteoPendiente,
      icon: (
        <Clock
          className={`w-3.5 h-3.5 ${
            filtroEstado === 'PENDIENTE' ? 'text-pastel-amber-fg' : 'text-muted-foreground/70'
          }`}
        />
      ),
      activeBadgeClass: 'bg-pastel-amber-bg text-pastel-amber-fg',
    },
    {
      id: 'ADELANTADO',
      label: 'Adelantados',
      count: conteoAdelantado,
      icon: (
        <Sparkles
          className={`w-3.5 h-3.5 ${
            filtroEstado === 'ADELANTADO' ? 'text-pastel-lavender-fg' : 'text-muted-foreground/70'
          }`}
        />
      ),
      activeBadgeClass: 'bg-pastel-lavender-bg text-pastel-lavender-fg',
    },
    {
      id: 'PAGADO',
      label: 'Pagados',
      count: conteoPagado,
      icon: (
        <CheckCircle2
          className={`w-3.5 h-3.5 ${
            filtroEstado === 'PAGADO' ? 'text-pastel-mint-fg' : 'text-muted-foreground/70'
          }`}
        />
      ),
      activeBadgeClass: 'bg-pastel-mint-bg text-pastel-mint-fg',
    },
    {
      id: 'TODOS',
      label: 'Todos',
      count: conteoTotal,
      icon: (
        <LayoutGrid
          className={`w-3.5 h-3.5 ${
            filtroEstado === 'TODOS' ? 'text-primary' : 'text-muted-foreground/70'
          }`}
        />
      ),
      activeBadgeClass: 'bg-primary-soft text-primary-soft-foreground',
    },
  ];

  return (
    <div className="inline-flex p-1 bg-muted/70 rounded-xl border border-border/60 text-xs overflow-x-auto no-scrollbar gap-0.5 max-w-full shrink-0">
      {pills.map((pill) => {
        const isActive = filtroEstado === pill.id;
        return (
          <button
            key={pill.id}
            type="button"
            onClick={() => onSelectFiltroEstado(pill.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all cursor-pointer ${
              isActive
                ? 'bg-card text-foreground shadow-2xs ring-1 ring-border/60 font-semibold'
                : 'text-muted-foreground hover:text-foreground font-medium'
            }`}
          >
            {pill.icon}
            <span>{pill.label}</span>
            <span
              className={`text-[10px] px-1.5 py-px rounded-full money-value font-semibold ${
                isActive ? pill.activeBadgeClass : 'bg-muted text-muted-foreground'
              }`}
            >
              {pill.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
