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
    borderTop: 'border-t-[3px] border-t-pastel-mint-fg',
    titleText: 'text-pastel-mint-fg',
    pillClass: 'bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border',
    icon: CheckCircle2,
  },
  EN_PLAZO: {
    headerBg: 'bg-[var(--sheet-status-plazo-bg)]',
    borderTop: 'border-t-[3px] border-t-pastel-amber-fg',
    titleText: 'text-pastel-amber-fg',
    pillClass: 'bg-pastel-amber-bg text-pastel-amber-fg border border-pastel-amber-border',
    icon: Clock,
  },
  ATRASADO: {
    headerBg: 'bg-[var(--sheet-status-atrasado-bg)]',
    borderTop: 'border-t-[3px] border-t-pastel-rose-fg',
    titleText: 'text-pastel-rose-fg',
    pillClass: 'bg-pastel-rose-bg text-pastel-rose-fg border border-pastel-rose-border',
    icon: AlertCircle,
  },
  PROXIMO: {
    headerBg: 'bg-[var(--sheet-status-proximo-bg)]',
    borderTop: 'border-t-[3px] border-t-border',
    titleText: 'text-muted-foreground',
    pillClass: 'bg-muted text-muted-foreground border border-border/80',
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
        {esExtra && <Sparkles className="w-3 h-3 text-pastel-amber-fg shrink-0" />}
        <span>{col.label}</span>
        {col.esPeriodoActual && (
          <span className="px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground text-[9px] font-bold leading-none tracking-wider shrink-0">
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
