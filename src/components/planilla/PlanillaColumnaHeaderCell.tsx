'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, Clock, MinusCircle, Sparkles } from 'lucide-react';
import type { EstadoPagoColumna, PlanillaColumna } from '@/lib/finanzas/planilla-types';

interface PlanillaColumnaHeaderCellProps {
  col: PlanillaColumna;
}

const STATUS_STYLE: Record<
  EstadoPagoColumna,
  {
    headerBg: string;
    borderTop: string;
    titleText: string;
    pillClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  PAGADO: {
    headerBg: 'bg-[var(--sheet-status-pagado-bg)]',
    borderTop: 'border-t-[3px] border-t-emerald-500',
    titleText: 'text-emerald-950 dark:text-emerald-200',
    pillClass:
      'bg-emerald-100/90 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-700/60',
    icon: CheckCircle2,
  },
  EN_PLAZO: {
    headerBg: 'bg-[var(--sheet-status-plazo-bg)]',
    borderTop: 'border-t-[3px] border-t-amber-400 dark:border-t-amber-500',
    titleText: 'text-amber-950 dark:text-amber-200',
    pillClass:
      'bg-amber-100/90 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200 border border-amber-200/80 dark:border-amber-700/60',
    icon: Clock,
  },
  ATRASADO: {
    headerBg: 'bg-[var(--sheet-status-atrasado-bg)]',
    borderTop: 'border-t-[3px] border-t-rose-500',
    titleText: 'text-rose-950 dark:text-rose-200',
    pillClass:
      'bg-rose-100/90 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200 border border-rose-200/80 dark:border-rose-700/60',
    icon: AlertCircle,
  },
  PROXIMO: {
    headerBg: 'bg-[var(--sheet-status-proximo-bg)]',
    borderTop: 'border-t-[3px] border-t-zinc-300 dark:border-t-zinc-700',
    titleText: 'text-zinc-700 dark:text-zinc-300',
    pillClass:
      'bg-zinc-200/75 text-zinc-600 dark:bg-zinc-800/80 dark:text-zinc-400 border border-zinc-300/70 dark:border-zinc-700/70',
    icon: MinusCircle,
  },
};

export function PlanillaColumnaHeaderCell({ col }: PlanillaColumnaHeaderCellProps) {
  const esExtra = col.tipoIngreso !== 'SUELDO';
  const style = STATUS_STYLE[col.estadoPago] || STATUS_STYLE.PROXIMO;
  const StatusIcon = style.icon;
  const progresoTexto =
    col.itemsTotal > 0 ? `${col.itemsPagados}/${col.itemsTotal}` : null;

  return (
    <th
      title={col.estadoPagoDetalle || col.conceptoIngreso}
      className={`min-w-[132px] border-r border-b border-border/50 px-2.5 py-1.5 text-center align-middle ${style.headerBg} ${style.borderTop}`}
    >
      <div
        className={`flex items-center justify-center gap-1 text-xs font-semibold tracking-wide uppercase ${style.titleText}`}
      >
        {esExtra && (
          <Sparkles className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
        )}
        <span>{col.label}</span>
        {col.esPeriodoActual && (
          <span className="px-1.5 py-0.5 rounded-full bg-sky-600 text-white dark:bg-sky-500 dark:text-zinc-950 text-[9px] font-bold leading-none tracking-wider shrink-0">
            ACTUAL
          </span>
        )}
      </div>

      <div className="text-[10px] font-normal text-muted-foreground leading-tight mt-0.5">
        {col.sublabel}
        {col.esVirtual ? ' · Proy.' : ''}
      </div>

      <div className="mt-1 flex items-center justify-center">
        <span
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9.5px] font-semibold leading-none tabular-nums ${style.pillClass}`}
        >
          <StatusIcon className="w-2.5 h-2.5 shrink-0" />
          <span>{col.estadoPagoLabel}</span>
          {progresoTexto && <span className="opacity-75">· {progresoTexto}</span>}
        </span>
      </div>
    </th>
  );
}
