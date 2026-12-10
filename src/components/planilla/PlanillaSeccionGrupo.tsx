'use client';

import React from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { PlanillaCelda, PlanillaColumna, PlanillaSeccion } from '@/lib/finanzas/planilla-types';
import { formatSheetNumber, getSeccionPastelStyle } from './helpers';
import { PlanillaFilaItem } from './PlanillaFilaItem';

interface PlanillaSeccionGrupoProps {
  seccion: PlanillaSeccion;
  columnas: PlanillaColumna[];
  moneda: string;
  colapsada: boolean;
  onToggleColapsar: (id: string) => void;
  selectedCellKey: string | null;
  onSelectCelda: (celda: PlanillaCelda, concepto: string, rect: DOMRect) => void;
}

export function PlanillaSeccionGrupo({
  seccion,
  columnas,
  moneda,
  colapsada,
  onToggleColapsar,
  selectedCellKey,
  onSelectCelda,
}: PlanillaSeccionGrupoProps) {
  const palette = getSeccionPastelStyle(seccion.id);

  return (
    <>
      {/* Fila separadora de sección en tono pastel suave */}
      <tr className={`${palette.rowBg} text-foreground`}>
        <td
          className={`sticky left-0 z-10 w-[96px] min-w-[96px] sm:w-[112px] sm:min-w-[112px] ${palette.stickyBg} border-r border-b border-border/60 px-2.5 py-2`}
        >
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
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums ${palette.countBadge}`}>
              {seccion.filas.length}
            </span>
          </button>
        </td>

        <td
          className={`sticky left-[96px] sm:left-[112px] z-10 w-[176px] min-w-[176px] sm:w-[248px] sm:min-w-[248px] ${palette.stickyBg} border-r border-b border-border/60 px-3 py-2`}
        >
          <button
            type="button"
            onClick={() => onToggleColapsar(seccion.id)}
            className="flex items-center gap-2 text-left w-full cursor-pointer"
          >
            <span className={`w-1 h-4 rounded-full shrink-0 ${palette.accentBar}`} />
            <span className="text-xs font-semibold uppercase tracking-wider text-foreground/90 truncate">
              {seccion.titulo}
            </span>
          </button>
        </td>

        <td
          className={`sticky left-[272px] sm:left-[360px] z-10 w-[76px] min-w-[76px] sm:w-[88px] sm:min-w-[88px] ${palette.stickyBg} border-r border-b border-border/60 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)]`}
        />

        {columnas.map((col) => {
          const subtotal = seccion.subtotalesPorColumna[col.id] || 0;
          return (
            <td
              key={col.id}
              className="border-r border-b border-border/60 px-3 py-2 text-right text-xs font-semibold tabular-nums text-foreground/80"
            >
              {subtotal > 0 ? (
                <span className="inline-flex items-baseline whitespace-nowrap">
                  <span className="text-[10px] font-normal text-muted-foreground/75 mr-1">{moneda}</span>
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
            onSelectCelda={onSelectCelda}
          />
        ))}
    </>
  );
}
