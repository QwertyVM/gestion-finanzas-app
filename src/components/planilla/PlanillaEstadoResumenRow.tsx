'use client';

import React from 'react';
import { Check, Clock, Filter, Zap } from 'lucide-react';
import type {
  FiltroEstadoPlanilla,
  PlanillaColumna,
} from '@/lib/finanzas/planilla-types';
import { formatSheetNumber } from './helpers';

interface PlanillaEstadoResumenRowProps {
  filtroEstado: FiltroEstadoPlanilla;
  filtroMedio: string;
  busqueda: string;
  hayFiltrosActivos: boolean;
  totalesFiltradosPorColumna: Record<string, number>;
  totalDeudaFiltrada: number;
  columnas: PlanillaColumna[];
  moneda: string;
}

const SHADOW_SM =
  'shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)] md:shadow-none md:dark:shadow-none';
const SHADOW_MD =
  'shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)]';

export function PlanillaEstadoResumenRow({
  filtroEstado,
  filtroMedio,
  busqueda,
  hayFiltrosActivos,
  totalesFiltradosPorColumna,
  totalDeudaFiltrada,
  columnas,
  moneda,
}: PlanillaEstadoResumenRowProps) {
  if (!hayFiltrosActivos) return null;

  const tieneFiltroTextoOMedio = filtroMedio !== 'TODOS' || busqueda.trim().length > 0;

  const buildLabel = () => {
    const partes: string[] = [];
    if (filtroEstado === 'PENDIENTE') partes.push('Por pagar');
    else if (filtroEstado === 'PAGADO') partes.push('Pagado');
    else if (filtroEstado === 'ADELANTADO') partes.push('Adelantado');
    else partes.push('Total');

    if (filtroMedio !== 'TODOS') partes.push(filtroMedio);
    if (busqueda.trim()) partes.push(`"${busqueda.trim()}"`);
    return partes.join(' · ');
  };

  const config =
    !tieneFiltroTextoOMedio && filtroEstado === 'PAGADO'
      ? {
          icon: Check,
          stickyBg: 'bg-emerald-50 dark:bg-[#0d1f19]',
          cellBg: 'bg-emerald-50 dark:bg-[#0d1f19] text-emerald-800 dark:text-emerald-300',
          iconClass: 'text-emerald-600 dark:text-emerald-400',
        }
      : !tieneFiltroTextoOMedio && filtroEstado === 'ADELANTADO'
      ? {
          icon: Zap,
          stickyBg: 'bg-violet-50 dark:bg-[#191326]',
          cellBg: 'bg-violet-50 dark:bg-[#191326] text-violet-800 dark:text-violet-300',
          iconClass: 'text-violet-600 dark:text-violet-400',
        }
      : !tieneFiltroTextoOMedio && filtroEstado === 'PENDIENTE'
      ? {
          icon: Clock,
          stickyBg: 'bg-amber-50 dark:bg-[#211a0f]',
          cellBg: 'bg-amber-50 dark:bg-[#211a0f] text-amber-800 dark:text-amber-300',
          iconClass: 'text-amber-600 dark:text-amber-400',
        }
      : {
          icon: Filter,
          stickyBg: 'bg-sky-50 dark:bg-[#101c28]',
          cellBg: 'bg-sky-50 dark:bg-[#101c28] text-sky-900 dark:text-sky-200',
          iconClass: 'text-sky-600 dark:text-sky-400',
        };

  const Icon = config.icon;
  const label = buildLabel();

  return (
    <tr>
      <th
        className={`hidden sm:table-cell sticky left-0 z-30 ${config.stickyBg} border-r border-b-2 border-b-border/80 border-r-border/60 px-3 py-2`}
      />
      <th
        className={`sticky left-0 sm:left-[108px] z-30 ${config.stickyBg} border-r border-b-2 border-b-border/80 border-r-border/60 px-3 py-2 ${SHADOW_SM}`}
        title={label}
      >
        <div className="flex items-center gap-1.5 text-xs font-semibold min-w-0">
          <Icon className={`w-3.5 h-3.5 shrink-0 ${config.iconClass}`} />
          <span className="text-foreground truncate">{label}</span>
        </div>
      </th>
      <th
        className={`hidden md:table-cell sticky left-[344px] z-30 ${config.cellBg} border-r border-b-2 border-b-border/80 border-r-border/60 px-2.5 py-2 text-right text-xs font-bold tabular-nums whitespace-nowrap ${SHADOW_MD}`}
      >
        {totalDeudaFiltrada > 0 ? (
          <>
            <span className="text-[10px] font-medium opacity-75 mr-1">{moneda}</span>
            <span>{formatSheetNumber(totalDeudaFiltrada)}</span>
          </>
        ) : (
          <span className="opacity-35 font-normal">—</span>
        )}
      </th>
      {columnas.map((col) => {
        const val = totalesFiltradosPorColumna[col.id] || 0;
        return (
          <th
            key={col.id}
            className={`border-r border-b-2 border-b-border/80 border-r-border/50 px-3 py-2 text-right text-[13px] font-bold tabular-nums whitespace-nowrap ${config.cellBg}`}
          >
            {val > 0 ? (
              <>
                <span className="text-[11px] font-medium opacity-75 mr-1">{moneda}</span>
                <span>{formatSheetNumber(val)}</span>
              </>
            ) : (
              <span className="opacity-35 font-normal">—</span>
            )}
          </th>
        );
      })}
    </tr>
  );
}
