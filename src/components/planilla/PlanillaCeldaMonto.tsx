'use client';

import React from 'react';
import { Check, Zap } from 'lucide-react';
import type { PlanillaCelda, PlanillaColumna } from '@/lib/finanzas/planilla-types';
import { formatSheetNumber } from './helpers';

interface PlanillaCeldaMontoProps {
  celda?: PlanillaCelda;
  columna: PlanillaColumna;
  moneda: string;
  isSelected: boolean;
  onSelectCelda: (celda: PlanillaCelda, rect: DOMRect) => void;
}

export function PlanillaCeldaMonto({
  celda,
  columna,
  moneda,
  isSelected,
  onSelectCelda,
}: PlanillaCeldaMontoProps) {
  const esColExtra = columna.tipoIngreso !== 'SUELDO';
  const colTint = esColExtra
    ? 'bg-amber-50/25 dark:bg-amber-950/10'
    : columna.esPeriodoActual
    ? 'bg-sky-50/25 dark:bg-sky-950/10'
    : '';

  if (!celda) {
    return (
      <td
        className={`border-r border-b border-border/45 px-2.5 py-2 text-right text-xs text-muted-foreground/20 select-none ${colTint}`}
      >
        ·
      </td>
    );
  }

  const esPagado = celda.estado === 'PAGADO';
  const esAdelantado = celda.estado === 'ADELANTADO';

  const cellStateBg = esAdelantado
    ? 'bg-violet-50/80 dark:bg-violet-950/35'
    : esPagado
    ? 'bg-emerald-50/60 dark:bg-emerald-950/25'
    : colTint;

  const textClass = esAdelantado
    ? 'text-violet-700 dark:text-violet-300 line-through decoration-violet-400/70'
    : esPagado
    ? 'text-emerald-800 dark:text-emerald-300'
    : 'text-foreground';

  const cuotaTexto =
    celda.cuotaActual && celda.totalCuotas && celda.totalCuotas > 1
      ? `${celda.cuotaActual}/${celda.totalCuotas}`
      : null;

  const tooltip = esAdelantado
    ? `Adelantado (no descuenta del Resto)${cuotaTexto ? ` · Cuota ${cuotaTexto}` : ''}`
    : esPagado
    ? `Pagado${cuotaTexto ? ` · Cuota ${cuotaTexto}` : ''}`
    : `Pendiente · Clic para editar${cuotaTexto ? ` · Cuota ${cuotaTexto}` : ''}`;

  return (
    <td
      className={`border-r border-b border-border/45 p-1 align-middle transition-colors ${cellStateBg}`}
    >
      <button
        type="button"
        title={tooltip}
        onClick={(e) => onSelectCelda(celda, e.currentTarget.getBoundingClientRect())}
        className={`group/cell w-full px-2 py-1 rounded-md flex items-center justify-between gap-1.5 text-[13px] tabular-nums transition-all cursor-pointer hover:bg-foreground/[0.06] dark:hover:bg-white/[0.07] ${
          isSelected ? 'ring-2 ring-foreground/80 bg-accent shadow-2xs' : ''
        }`}
      >
        <span className="inline-flex items-center gap-1 shrink-0">
          {esPagado && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
          {esAdelantado && <Zap className="w-3 h-3 text-violet-600 dark:text-violet-400" />}
          {cuotaTexto && (
            <span className="text-[10px] font-medium text-muted-foreground/75 bg-muted/70 px-1 py-0.2 rounded">
              {cuotaTexto}
            </span>
          )}
        </span>

        <span className={`ml-auto inline-flex items-baseline whitespace-nowrap ${textClass}`}>
          <span className="text-[11px] font-normal text-muted-foreground/65 mr-1">{moneda}</span>
          <span className="font-medium">{formatSheetNumber(celda.monto)}</span>
        </span>
      </button>
    </td>
  );
}
