'use client';

import React from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { PlanillaCelda, PlanillaColumna, PlanillaSeccion } from '@/lib/finanzas/planilla-types';
import { formatSheetNumber, getSeccionPastelStyle, PLANILLA_STICKY_COLS } from './helpers';
import { PlanillaFilaItem } from './PlanillaFilaItem';

interface PlanillaSeccionGrupoProps {
  seccion: PlanillaSeccion;
  columnas: PlanillaColumna[];
  moneda: string;
  colapsada: boolean;
  onToggleColapsar: (id: string) => void;
  selectedCellKey: string | null;
  mutatingCellKey: string | null;
  onSelectCelda: (celda: PlanillaCelda, concepto: string, rect: DOMRect) => void;
  onTogglePagoRapido: (celda: PlanillaCelda) => void;
}

export function PlanillaSeccionGrupo({
  seccion,
  columnas,
  moneda,
  colapsada,
  onToggleColapsar,
  selectedCellKey,
  mutatingCellKey,
  onSelectCelda,
  onTogglePagoRapido,
}: PlanillaSeccionGrupoProps) {
  const palette = getSeccionPastelStyle(seccion.id, seccion.colorHex);

  return (
    <>
      {/* Fila separadora de sección neutra con acento pastel (respeta colorHex por categoría) */}
      <tr className="bg-zinc-50 dark:bg-zinc-900 text-foreground">
        <td className={`${PLANILLA_STICKY_COLS.medioBase} z-10 bg-zinc-50 dark:bg-zinc-900 border-r border-b border-border/60 px-3 py-2`}>
          <button
            type="button"
            onClick={() => onToggleColapsar(seccion.id)}
            className="inline-flex items-center gap-1.5 cursor-pointer group/sec"
            title={colapsada ? 'Expandir sección' : 'Colapsar sección'}
          >
            {colapsada ? (
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover/sec:text-foreground transition" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover/sec:text-foreground transition" />
            )}
            <span
              className={`px-1.5 py-0.5 leading-none rounded-full text-[10px] font-semibold tabular-nums ${palette.countBadge}`}
            >
              {seccion.filas.length}
            </span>
          </button>
        </td>

        <td
          className={`${PLANILLA_STICKY_COLS.conceptoBase} z-10 bg-zinc-50 dark:bg-zinc-900 border-r border-b border-border/60 px-3 py-2`}
        >
          <button
            type="button"
            onClick={() => onToggleColapsar(seccion.id)}
            className="flex items-center gap-2 text-left w-full cursor-pointer"
          >
            <span className="sm:hidden shrink-0 text-muted-foreground">
              {colapsada ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </span>
            <span
              className={`w-1 h-4 rounded-full shrink-0 ${palette.accentBar}`}
              style={palette.accentStyle}
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-foreground/90 truncate">
              {seccion.titulo}
            </span>
            <span className="sm:hidden ml-auto text-[10px] font-semibold tabular-nums text-muted-foreground">
              {seccion.filas.length}
            </span>
          </button>
        </td>

        {/* Subtotal de deuda pendiente de esta sección */}
        <td
          title={
            seccion.deudaRestanteTotal > 0
              ? `Saldo pendiente por cancelar en ${seccion.titulo}`
              : undefined
          }
          className={`${PLANILLA_STICKY_COLS.deudaBase} z-10 bg-zinc-50 dark:bg-zinc-900 border-r border-b border-border/60 px-2.5 py-2 text-right text-xs font-semibold tabular-nums whitespace-nowrap`}
        >
          {seccion.deudaRestanteTotal > 0 ? (
            <span className="inline-flex items-baseline text-foreground/90">
              <span className="text-[10px] font-normal text-muted-foreground mr-1">{moneda}</span>
              <span>{formatSheetNumber(seccion.deudaRestanteTotal)}</span>
            </span>
          ) : null}
        </td>

        {columnas.map((col) => {
          const subtotal = seccion.subtotalesPorColumna[col.id] || 0;
          return (
            <td
              key={col.id}
              className="border-r border-b border-border/45 px-3 py-2 text-right text-xs font-semibold tabular-nums text-foreground/85"
            >
              {subtotal > 0 ? (
                <span className="inline-flex items-baseline whitespace-nowrap">
                  <span className="text-[10px] font-normal text-muted-foreground/75 mr-1">
                    {moneda}
                  </span>
                  <span>{formatSheetNumber(subtotal)}</span>
                </span>
              ) : (
                <span className="text-muted-foreground/25">—</span>
              )}
            </td>
          );
        })}
      </tr>

      {/* Filas de ítems */}
      {!colapsada &&
        seccion.filas.map((fila) => (
          <PlanillaFilaItem
            key={fila.rowKey}
            fila={fila}
            columnas={columnas}
            moneda={moneda}
            selectedCellKey={selectedCellKey}
            mutatingCellKey={mutatingCellKey}
            onSelectCelda={onSelectCelda}
            onTogglePagoRapido={onTogglePagoRapido}
          />
        ))}
    </>
  );
}
