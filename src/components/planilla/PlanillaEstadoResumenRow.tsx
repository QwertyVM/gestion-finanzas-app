'use client';

import React from 'react';
import { Check, Clock, Filter, Zap } from 'lucide-react';
import type { FiltroEstadoPlanilla, PlanillaColumna } from '@/lib/finanzas/planilla-types';
import { formatSheetNumber, PLANILLA_STICKY_COLS } from './helpers';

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

  const partes: string[] = [];
  if (filtroEstado === 'PENDIENTE') partes.push('Por pagar');
  else if (filtroEstado === 'PAGADO') partes.push('Pagado');
  else if (filtroEstado === 'ADELANTADO') partes.push('Adelantado');
  else partes.push('Total');
  if (filtroMedio !== 'TODOS') partes.push(filtroMedio);
  if (busqueda.trim()) partes.push(`"${busqueda.trim()}"`);
  const label = partes.join(' · ');

  const config =
    !tieneFiltroTextoOMedio && filtroEstado === 'PAGADO'
      ? {
          icon: Check,
          stickyBg: 'bg-[var(--sheet-filter-pagado-bg)]',
          cellBg: 'bg-[var(--sheet-filter-pagado-bg)] text-emerald-800 dark:text-emerald-300',
          iconClass: 'text-emerald-600 dark:text-emerald-400',
        }
      : !tieneFiltroTextoOMedio && filtroEstado === 'ADELANTADO'
      ? {
          icon: Zap,
          stickyBg: 'bg-[var(--sheet-filter-adelanto-bg)]',
          cellBg: 'bg-[var(--sheet-filter-adelanto-bg)] text-violet-800 dark:text-violet-300',
          iconClass: 'text-violet-600 dark:text-violet-400',
        }
      : !tieneFiltroTextoOMedio && filtroEstado === 'PENDIENTE'
      ? {
          icon: Clock,
          stickyBg: 'bg-[var(--sheet-filter-pendiente-bg)]',
          cellBg: 'bg-[var(--sheet-filter-pendiente-bg)] text-amber-800 dark:text-amber-300',
          iconClass: 'text-amber-600 dark:text-amber-400',
        }
      : {
          icon: Filter,
          stickyBg: 'bg-[var(--sheet-filter-default-bg)]',
          cellBg: 'bg-[var(--sheet-filter-default-bg)] text-sky-900 dark:text-sky-200',
          iconClass: 'text-sky-600 dark:text-sky-400',
        };

  const Icon = config.icon;

  return (
    <tr>
      <th
        className={`${PLANILLA_STICKY_COLS.medioBase} z-30 ${config.stickyBg} border-r border-b-2 border-b-border/80 border-r-border/60 px-3 py-1.5`}
      />
      <th
        className={`${PLANILLA_STICKY_COLS.conceptoBase} z-30 ${config.stickyBg} border-r border-b-2 border-b-border/80 border-r-border/60 px-3 py-1.5`}
        title={label}
      >
        <div className="flex items-center gap-1.5 text-xs font-semibold min-w-0">
          <Icon className={`w-3.5 h-3.5 shrink-0 ${config.iconClass}`} />
          <span className="text-foreground truncate">{label}</span>
        </div>
      </th>
      <th
        className={`${PLANILLA_STICKY_COLS.deudaBase} z-30 ${config.cellBg} border-r border-b-2 border-b-border/80 border-r-border/60 px-2.5 py-1.5 text-right text-xs font-bold tabular-nums whitespace-nowrap`}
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
            className={`border-r border-b-2 border-b-border/80 border-r-border/50 px-3 py-1.5 text-right text-[12.5px] font-bold tabular-nums whitespace-nowrap ${config.cellBg}`}
          >
            {val > 0 ? (
              <>
                <span className="text-[10.5px] font-medium opacity-75 mr-1">{moneda}</span>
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
