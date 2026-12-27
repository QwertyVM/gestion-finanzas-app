'use client';

import React from 'react';
import type { PlanillaCelda, PlanillaColumna, PlanillaFila } from '@/lib/finanzas/planilla-types';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatSheetNumber, formatUsdBadge, PLANILLA_STICKY_COLS } from './helpers';
import { PlanillaCeldaMonto } from './PlanillaCeldaMonto';

interface PlanillaFilaItemProps {
  fila: PlanillaFila;
  columnas: PlanillaColumna[];
  moneda: string;
  selectedCellKey: string | null;
  mutatingCellKey: string | null;
  onSelectCelda: (celda: PlanillaCelda, concepto: string, rect: DOMRect) => void;
  onTogglePagoRapido: (celda: PlanillaCelda) => void;
}

export function PlanillaFilaItem({
  fila,
  columnas,
  moneda,
  selectedCellKey,
  mutatingCellKey,
  onSelectCelda,
  onTogglePagoRapido,
}: PlanillaFilaItemProps) {
  const usdTexto = formatUsdBadge(fila.montoUsdReferencia);
  const tieneDotColor = Boolean(fila.medioPagoColor);
  const deuda = fila.deudaRestante;

  return (
    <tr className="group hover:bg-surface-subtle transition-colors">
      {/* Col A: Medio de Pago (Sticky en >= sm) */}
      <td
        className={`${PLANILLA_STICKY_COLS.medioBase} z-10 bg-card group-hover:bg-surface-subtle border-r border-b border-border/45 px-3 py-2 align-middle transition-colors`}
        title={fila.medioPagoSublabel || fila.medioPagoLabel}
      >
        <span className="inline-flex items-center gap-1.5 max-w-full px-2 py-0.5 rounded-md text-[11px] font-medium tracking-wide bg-muted text-foreground/85 border border-border/70">
          {tieneDotColor && (
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: fila.medioPagoColor || '#6366f1' }}
            />
          )}
          <span className="truncate">{fila.medioPagoLabel}</span>
        </span>
      </td>

      {/* Col B: Concepto + badge USD inline (y medio/deuda compacta en < lg) */}
      <td
        className={`${PLANILLA_STICKY_COLS.conceptoBase} z-10 bg-card group-hover:bg-surface-subtle border-r border-b border-border/45 px-3 py-2 text-sm text-foreground align-middle transition-colors`}
        title={fila.subtexto ? `${fila.concepto} · ${fila.subtexto}` : fila.concepto}
      >
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="truncate font-normal text-sm leading-snug text-foreground">
            {fila.concepto}
          </span>
          {usdTexto && (
            <StatusBadge tone="sky" size="xs" className="money-value shrink-0">
              {usdTexto}
            </StatusBadge>
          )}
        </div>
        {/* Micro-línea responsive (< lg): medio de pago (< sm) + deuda restante (< lg) */}
        <div className="lg:hidden flex items-center gap-1.5 mt-0.5 text-[10px] text-muted-foreground truncate money-value">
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
            <span className="shrink-0 text-pastel-amber-fg font-medium">
              {deuda.montoRestante > 0
                ? `Resta ${moneda} ${formatSheetNumber(deuda.montoRestante)} (${deuda.cuotasPendientes}/${deuda.cuotasTotales})`
                : 'Liquidado'}
            </span>
          )}
        </div>
      </td>

      {/* Col C: Por cancelar (Sticky en >= lg para no asfixiar pantallas md) */}
      <td
        className={`${PLANILLA_STICKY_COLS.deudaBase} z-10 bg-card group-hover:bg-surface-subtle border-r border-b border-border/55 px-2.5 py-1.5 text-right align-middle transition-colors`}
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
            <div className="money-value leading-tight">
              <div className="text-[12.5px] font-semibold text-foreground whitespace-nowrap">
                <span className="text-[10px] font-normal text-muted-foreground/75 mr-1">{moneda}</span>
                {formatSheetNumber(deuda.montoRestante)}
              </div>
              <div className="text-[10px] font-medium text-muted-foreground mt-0.5">
                {deuda.cuotasPendientes}/{deuda.cuotasTotales}
              </div>
            </div>
          ) : (
            <StatusBadge tone="mint" size="xs">
              Liquidado
            </StatusBadge>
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
            isMutating={Boolean(cellKey && mutatingCellKey === cellKey)}
            onSelectCelda={(c, rect) => onSelectCelda(c, fila.concepto, rect)}
            onTogglePagoRapido={onTogglePagoRapido}
          />
        );
      })}
    </tr>
  );
}
