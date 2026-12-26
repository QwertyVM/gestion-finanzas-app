'use client';

import React from 'react';
import { Check, Loader2, Zap } from 'lucide-react';
import type { PlanillaCelda, PlanillaColumna } from '@/lib/finanzas/planilla-types';
import { formatSheetNumber } from './helpers';

interface PlanillaCeldaMontoProps {
  celda?: PlanillaCelda;
  columna: PlanillaColumna;
  moneda: string;
  isSelected: boolean;
  isMutating: boolean;
  onSelectCelda: (celda: PlanillaCelda, rect: DOMRect) => void;
  onTogglePagoRapido: (celda: PlanillaCelda) => void;
}

export function PlanillaCeldaMonto({
  celda,
  columna,
  moneda,
  isSelected,
  isMutating,
  onSelectCelda,
  onTogglePagoRapido,
}: PlanillaCeldaMontoProps) {
  const esColExtra = columna.tipoIngreso !== 'SUELDO';
  const colTint =
    columna.estadoPago === 'PROXIMO'
      ? 'bg-zinc-50/45 dark:bg-zinc-900/25'
      : esColExtra
      ? 'bg-amber-50/20 dark:bg-amber-950/10'
      : columna.esPeriodoActual
      ? 'bg-sky-50/15 dark:bg-sky-950/10'
      : '';

  if (!celda) {
    return (
      <td
        className={`border-r border-b border-border/35 px-2.5 py-2 select-none ${colTint}`}
        aria-hidden="true"
      />
    );
  }

  const esPagado = celda.estado === 'PAGADO';
  const esAdelantado = celda.estado === 'ADELANTADO';
  const esPendienteAtrasado = !esPagado && !esAdelantado && columna.estadoPago === 'ATRASADO';

  const cellStateBg = esAdelantado
    ? 'bg-violet-50/75 dark:bg-violet-950/35'
    : esPagado
    ? 'bg-emerald-50/60 dark:bg-emerald-950/25'
    : esPendienteAtrasado
    ? 'bg-rose-50/45 dark:bg-rose-950/20'
    : colTint;

  const textClass = esAdelantado
    ? 'text-violet-700 dark:text-violet-300 line-through decoration-violet-400/70'
    : esPagado
    ? 'text-emerald-800 dark:text-emerald-300'
    : esPendienteAtrasado
    ? 'text-rose-800 dark:text-rose-300'
    : 'text-foreground';

  const cuotaTexto =
    celda.cuotaActual && celda.totalCuotas && celda.totalCuotas > 1
      ? `${celda.cuotaActual}/${celda.totalCuotas}`
      : null;

  const tooltip = esAdelantado
    ? `Adelantado (no descuenta del Resto)${cuotaTexto ? ` · Cuota ${cuotaTexto}` : ''}`
    : esPagado
    ? `Pagado · Clic para editar${cuotaTexto ? ` · Cuota ${cuotaTexto}` : ''}`
    : `Pendiente · Clic para editar${cuotaTexto ? ` · Cuota ${cuotaTexto}` : ''}`;

  return (
    <td
      className={`border-r border-b border-border/35 p-1 align-middle transition-colors ${cellStateBg}`}
    >
      <div
        className={`group/cell w-full rounded-md flex items-center justify-between gap-1 transition-all ${
          isSelected
            ? 'ring-2 ring-foreground/80 bg-accent shadow-sm'
            : 'hover:bg-foreground/[0.05] dark:hover:bg-white/[0.06]'
        }`}
      >
        {/* Micro-botón 1-clic visible en táctiles y con estado loading por celda */}
        {esAdelantado ? (
          <span
            className="pl-1.5 py-1 inline-flex items-center shrink-0"
            title="Adelantado (no resta al Resto)"
          >
            <Zap className="w-3 h-3 text-violet-600 dark:text-violet-400" />
          </span>
        ) : (
          <button
            type="button"
            disabled={isMutating}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePagoRapido(celda);
            }}
            title={esPagado ? 'Marcar como pendiente' : 'Marcar como pagado en 1 clic'}
            aria-label={esPagado ? 'Marcar como pendiente' : 'Marcar como pagado'}
            className={`ml-1 w-4 h-4 rounded flex items-center justify-center shrink-0 transition cursor-pointer disabled:cursor-wait ${
              esPagado
                ? 'bg-emerald-600/15 dark:bg-emerald-400/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/25'
                : 'border border-border/75 text-muted-foreground/35 opacity-60 sm:opacity-35 sm:group-hover/cell:opacity-100 focus:opacity-100 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400'
            }`}
          >
            {isMutating ? (
              <Loader2 className="w-2.5 h-2.5 animate-spin text-muted-foreground" />
            ) : (
              <Check className="w-2.5 h-2.5 stroke-[2.75]" />
            )}
          </button>
        )}

        {/* Botón principal de celda: abre el popover completo */}
        <button
          type="button"
          title={tooltip}
          disabled={isMutating}
          onClick={(e) => onSelectCelda(celda, e.currentTarget.getBoundingClientRect())}
          className="flex-1 px-1.5 py-1 flex items-center justify-end gap-1.5 text-sm tabular-nums cursor-pointer min-w-0 disabled:opacity-70"
        >
          {cuotaTexto && (
            <span className="text-[10px] font-medium text-muted-foreground/80 bg-muted/70 px-1 py-0.5 leading-none rounded shrink-0">
              {cuotaTexto}
            </span>
          )}
          <span className={`inline-flex items-baseline whitespace-nowrap ${textClass}`}>
            <span className="text-[11px] font-normal text-muted-foreground/65 mr-1">{moneda}</span>
            <span className="font-medium">{formatSheetNumber(celda.monto)}</span>
          </span>
        </button>
      </div>
    </td>
  );
}
