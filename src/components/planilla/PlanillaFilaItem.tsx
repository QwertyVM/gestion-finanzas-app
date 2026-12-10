'use client';

import React from 'react';
import type { PlanillaCelda, PlanillaColumna, PlanillaFila } from '@/lib/finanzas/planilla-types';
import { formatUsdBadge } from './helpers';
import { PlanillaCeldaMonto } from './PlanillaCeldaMonto';

interface PlanillaFilaItemProps {
  fila: PlanillaFila;
  columnas: PlanillaColumna[];
  moneda: string;
  selectedCellKey: string | null;
  onSelectCelda: (celda: PlanillaCelda, concepto: string, rect: DOMRect) => void;
}

export function PlanillaFilaItem({
  fila,
  columnas,
  moneda,
  selectedCellKey,
  onSelectCelda,
}: PlanillaFilaItemProps) {
  const usdTexto = formatUsdBadge(fila.montoUsdReferencia);

  return (
    <tr className="group hover:bg-muted/35 dark:hover:bg-muted/20 transition-colors">
      {/* Col A: Medio de Pago (Sticky con pill pastel) */}
      <td
        className="sticky left-0 z-10 w-[96px] min-w-[96px] sm:w-[112px] sm:min-w-[112px] bg-card group-hover:bg-muted/35 dark:group-hover:bg-zinc-900 border-r border-b border-border/45 px-2.5 py-2 align-middle transition-colors"
        title={fila.medioPagoSublabel || fila.medioPagoLabel}
      >
        {fila.esTarjeta ? (
          <span className="inline-flex items-center gap-1.5 max-w-full px-2 py-0.5 rounded-md text-[11px] font-semibold tracking-wide bg-indigo-50/90 dark:bg-indigo-950/55 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: fila.medioPagoColor || '#4f46e5' }}
            />
            <span className="truncate">{fila.medioPagoLabel}</span>
          </span>
        ) : (
          <span className="inline-flex items-center max-w-full px-2 py-0.5 rounded-md text-[11px] font-medium tracking-wide bg-zinc-100/90 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/50 truncate">
            {fila.medioPagoLabel}
          </span>
        )}
      </td>

      {/* Col B: Concepto (Sticky) */}
      <td
        className="sticky left-[96px] sm:left-[112px] z-10 w-[176px] min-w-[176px] sm:w-[248px] sm:min-w-[248px] bg-card group-hover:bg-muted/35 dark:group-hover:bg-zinc-900 border-r border-b border-border/45 px-3 py-2 text-sm text-foreground align-middle transition-colors"
        title={fila.subtexto ? `${fila.concepto} · ${fila.subtexto}` : fila.concepto}
      >
        <div className="truncate font-normal text-[13.5px] leading-snug">{fila.concepto}</div>
      </td>

      {/* Col C: USD (Sticky con pill pastel teal) */}
      <td className="sticky left-[272px] sm:left-[360px] z-10 w-[76px] min-w-[76px] sm:w-[88px] sm:min-w-[88px] bg-card group-hover:bg-muted/35 dark:group-hover:bg-zinc-900 border-r border-b border-border/60 px-2 py-2 text-right align-middle shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)] transition-colors">
        {usdTexto ? (
          <span className="inline-flex items-center justify-end px-1.5 py-0.5 rounded-md text-[11px] font-semibold tabular-nums bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/75 dark:border-teal-800/60">
            {usdTexto}
          </span>
        ) : (
          <span className="text-transparent select-none text-xs">—</span>
        )}
      </td>

      {/* Columnas de periodos / ingresos */}
      {columnas.map((col) => {
        const celda = fila.celdas[col.id];
        const cellKey = celda ? `${celda.itemId}:${celda.columnaId}` : null;
        return (
          <PlanillaCeldaMonto
            key={col.id}
            celda={celda}
            columna={col}
            moneda={moneda}
            isSelected={Boolean(cellKey && selectedCellKey === cellKey)}
            onSelectCelda={(c, rect) => onSelectCelda(c, fila.concepto, rect)}
          />
        );
      })}
    </tr>
  );
}
