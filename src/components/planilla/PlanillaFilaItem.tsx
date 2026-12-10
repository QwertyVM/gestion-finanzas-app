'use client';

import React from 'react';
import type { PlanillaCelda, PlanillaColumna, PlanillaFila } from '@/lib/finanzas/planilla-types';
import { formatSheetNumber, formatUsdBadge } from './helpers';
import { PlanillaCeldaMonto } from './PlanillaCeldaMonto';

interface PlanillaFilaItemProps {
  fila: PlanillaFila;
  columnas: PlanillaColumna[];
  moneda: string;
  selectedCellKey: string | null;
  onSelectCelda: (celda: PlanillaCelda, concepto: string, rect: DOMRect) => void;
  onTogglePagoRapido: (celda: PlanillaCelda) => void;
}

const SHADOW_SM =
  'shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)] md:shadow-none md:dark:shadow-none';
const SHADOW_MD =
  'shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)]';

export function PlanillaFilaItem({
  fila,
  columnas,
  moneda,
  selectedCellKey,
  onSelectCelda,
  onTogglePagoRapido,
}: PlanillaFilaItemProps) {
  const usdTexto = formatUsdBadge(fila.montoUsdReferencia);
  const tieneDotColor = Boolean(fila.medioPagoColor);
  const deuda = fila.deudaRestante;

  return (
    <tr className="group hover:bg-zinc-50 dark:hover:bg-zinc-900/60 transition-colors">
      {/* Col A: Medio de Pago (Sticky solo en >= sm, fondo 100% opaco en hover) */}
      <td
        className="hidden sm:table-cell sticky left-0 z-10 w-[108px] min-w-[108px] bg-card group-hover:bg-zinc-50 dark:group-hover:bg-zinc-900 border-r border-b border-border/40 px-3 py-2 align-middle transition-colors"
        title={fila.medioPagoSublabel || fila.medioPagoLabel}
      >
        <span className="inline-flex items-center gap-1.5 max-w-full px-2 py-0.5 rounded-md text-[11px] font-medium tracking-wide bg-zinc-100/80 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 border border-border/60">
          {tieneDotColor && (
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: fila.medioPagoColor || '#6366f1' }}
            />
          )}
          <span className="truncate">{fila.medioPagoLabel}</span>
        </span>
      </td>

      {/* Col B: Concepto + badge USD inline (y medio/deuda compacta en < md) */}
      <td
        className={`sticky left-0 sm:left-[108px] z-10 w-[156px] min-w-[156px] sm:w-[236px] sm:min-w-[236px] bg-card group-hover:bg-zinc-50 dark:group-hover:bg-zinc-900 border-r border-b border-border/45 px-3 py-2 text-sm text-foreground align-middle transition-colors ${SHADOW_SM}`}
        title={fila.subtexto ? `${fila.concepto} · ${fila.subtexto}` : fila.concepto}
      >
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="truncate font-normal text-sm leading-snug text-foreground">
            {fila.concepto}
          </span>
          {usdTexto && (
            <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 leading-none rounded text-[10px] font-semibold tabular-nums bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/75 dark:border-teal-800/60">
              {usdTexto}
            </span>
          )}
        </div>
        {/* Micro-línea móvil/tablet (< md): medio de pago (< sm) + deuda restante (< md) */}
        <div className="md:hidden flex items-center gap-1.5 mt-0.5 text-[10px] text-muted-foreground truncate tabular-nums">
          <span className="sm:hidden inline-flex items-center gap-1 truncate">
            {tieneDotColor && (
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: fila.medioPagoColor || '#6366f1' }}
              />
            )}
            <span className="truncate">{fila.medioPagoLabel}</span>
          </span>
          {deuda && (
            <span className="shrink-0 text-amber-700 dark:text-amber-300 font-medium">
              {deuda.montoRestante > 0
                ? `Resta ${moneda} ${formatSheetNumber(deuda.montoRestante)} (${deuda.cuotasPendientes}/${deuda.cuotasTotales})`
                : 'Liquidado'}
            </span>
          )}
        </div>
      </td>

      {/* Col C: Por cancelar (Sticky junto a Concepto en >= md) */}
      <td
        className={`hidden md:table-cell sticky left-[344px] z-10 w-[118px] min-w-[118px] bg-card group-hover:bg-zinc-50 dark:group-hover:bg-zinc-900 border-r border-b border-border/55 px-2.5 py-1.5 text-right align-middle transition-colors ${SHADOW_MD}`}
        title={
          deuda
            ? deuda.montoRestante > 0
              ? `Faltan ${deuda.cuotasPendientes} de ${deuda.cuotasTotales} cuotas por pagar`
              : `Todas las ${deuda.cuotasTotales} cuotas han sido canceladas`
            : undefined
        }
      >
        {deuda ? (
          deuda.montoRestante > 0 ? (
            <div className="tabular-nums leading-tight">
              <div className="text-[12.5px] font-semibold text-foreground whitespace-nowrap">
                <span className="text-[10px] font-normal text-muted-foreground/75 mr-1">{moneda}</span>
                {formatSheetNumber(deuda.montoRestante)}
              </div>
              <div className="text-[10px] font-medium text-muted-foreground mt-0.5">
                {deuda.cuotasPendientes}/{deuda.cuotasTotales}
              </div>
            </div>
          ) : (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60">
              Liquidado
            </span>
          )
        ) : null}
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
            onTogglePagoRapido={onTogglePagoRapido}
          />
        );
      })}
    </tr>
  );
}
