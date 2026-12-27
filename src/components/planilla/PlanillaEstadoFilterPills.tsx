'use client';

import React from 'react';
import { Check, Clock, Zap } from 'lucide-react';
import type {
  FiltroEstadoPlanilla,
  PlanillaConteoEstados,
} from '@/lib/finanzas/planilla-types';

interface PlanillaEstadoFilterPillsProps {
  filtroEstado: FiltroEstadoPlanilla;
  onChangeFiltroEstado: (estado: FiltroEstadoPlanilla) => void;
  conteo: PlanillaConteoEstados;
}

export function PlanillaEstadoFilterPills({
  filtroEstado,
  onChangeFiltroEstado,
  conteo,
}: PlanillaEstadoFilterPillsProps) {
  const opciones: Array<{
    id: FiltroEstadoPlanilla;
    label: string;
    count: number;
    icon?: typeof Clock;
    activeClass: string;
    badgeActive: string;
  }> = [
    {
      id: 'TODOS',
      label: 'Todos',
      count: conteo.todos,
      activeClass: 'bg-card text-foreground shadow-sm font-semibold',
      badgeActive: 'bg-muted text-foreground',
    },
    {
      id: 'PENDIENTE',
      label: 'Pendientes',
      count: conteo.pendiente,
      icon: Clock,
      activeClass:
        'bg-pastel-amber-bg text-pastel-amber-fg ring-1 ring-inset ring-pastel-amber-border font-semibold',
      badgeActive: 'bg-card/80 text-pastel-amber-fg',
    },
    {
      id: 'PAGADO',
      label: 'Pagados',
      count: conteo.pagado,
      icon: Check,
      activeClass:
        'bg-pastel-mint-bg text-pastel-mint-fg ring-1 ring-inset ring-pastel-mint-border font-semibold',
      badgeActive: 'bg-card/80 text-pastel-mint-fg',
    },
  ];

  if (conteo.adelantado > 0 || filtroEstado === 'ADELANTADO') {
    opciones.push({
      id: 'ADELANTADO',
      label: 'Adelantados',
      count: conteo.adelantado,
      icon: Zap,
      activeClass:
        'bg-pastel-lavender-bg text-pastel-lavender-fg ring-1 ring-inset ring-pastel-lavender-border font-semibold',
      badgeActive: 'bg-card/80 text-pastel-lavender-fg',
    });
  }

  return (
    <div className="inline-flex flex-wrap items-center bg-muted/60 p-0.5 rounded-lg border border-border/50 gap-0.5">
      {opciones.map((op) => {
        const Icon = op.icon;
        const isActive = filtroEstado === op.id;
        return (
          <button
            key={op.id}
            type="button"
            onClick={() => onChangeFiltroEstado(op.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition cursor-pointer ${
              isActive
                ? op.activeClass
                : 'text-muted-foreground hover:text-foreground font-medium'
            }`}
          >
            {Icon && <Icon className="w-3 h-3 shrink-0" />}
            <span>{op.label}</span>
            <span
              className={`px-1.5 py-0.5 leading-none rounded-full text-[10px] tabular-nums ${
                isActive ? op.badgeActive : 'bg-muted/80 text-muted-foreground'
              }`}
            >
              {op.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
