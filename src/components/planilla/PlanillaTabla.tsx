'use client';

import React from 'react';
import { Pencil, Sparkles, TrendingUp, Wallet } from 'lucide-react';
import type {
  PlanillaCelda,
  PlanillaColumna,
  PlanillaSeccion,
} from '@/lib/finanzas/planilla-types';
import { formatSheetMoney, formatSheetNumber } from './helpers';
import { PlanillaSeccionGrupo } from './PlanillaSeccionGrupo';

interface PlanillaTablaProps {
  columnas: PlanillaColumna[];
  secciones: PlanillaSeccion[];
  moneda: string;
  colapsadas: Record<string, boolean>;
  onToggleColapsar: (id: string) => void;
  selectedCellKey: string | null;
  onSelectCelda: (celda: PlanillaCelda, concepto: string, rect: DOMRect) => void;
  onEditarIngresoColumna: (col: PlanillaColumna) => void;
}

export function PlanillaTabla({
  columnas,
  secciones,
  moneda,
  colapsadas,
  onToggleColapsar,
  selectedCellKey,
  onSelectCelda,
  onEditarIngresoColumna,
}: PlanillaTablaProps) {
  return (
    <div className="bg-card border border-border/75 rounded-2xl shadow-xs overflow-hidden">
      <div className="overflow-x-auto max-h-[74vh] overflow-y-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-20">
            {/* Fila 1: Encabezado minimalista de periodos / ingresos extra */}
            <tr className="bg-muted/80 dark:bg-zinc-900 text-muted-foreground">
              <th className="sticky left-0 z-30 w-[96px] min-w-[96px] sm:w-[112px] sm:min-w-[112px] bg-[#f4f4f6] dark:bg-zinc-900 border-r border-b border-border/70 px-2.5 py-3 text-[11px] font-semibold uppercase tracking-wider">
                Medio
              </th>
              <th className="sticky left-[96px] sm:left-[112px] z-30 w-[176px] min-w-[176px] sm:w-[248px] sm:min-w-[248px] bg-[#f4f4f6] dark:bg-zinc-900 border-r border-b border-border/70 px-3 py-3 text-[11px] font-semibold uppercase tracking-wider">
                Concepto
              </th>
              <th className="sticky left-[272px] sm:left-[360px] z-30 w-[76px] min-w-[76px] sm:w-[88px] sm:min-w-[88px] bg-[#f4f4f6] dark:bg-zinc-900 border-r border-b border-border/70 px-2 py-3 text-[11px] font-semibold uppercase tracking-wider text-right shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)]">
                USD
              </th>
              {columnas.map((col) => {
                const esExtra = col.tipoIngreso !== 'SUELDO';
                const headerAccent = esExtra
                  ? 'bg-amber-50/95 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-t-2 border-t-amber-400'
                  : col.esPeriodoActual
                  ? 'bg-sky-50/90 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 border-t-2 border-t-sky-500'
                  : 'bg-[#f4f4f6] dark:bg-zinc-900 text-foreground';
                return (
                  <th
                    key={col.id}
                    className={`min-w-[126px] border-r border-b border-border/70 px-2.5 py-2.5 text-center align-middle ${headerAccent}`}
                  >
                    <div className="flex items-center justify-center gap-1 text-xs font-semibold tracking-wide uppercase">
                      {esExtra && <Sparkles className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />}
                      {col.esPeriodoActual && (
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                      )}
                      <span>{col.label}</span>
                    </div>
                    <div className="text-[10px] font-normal text-muted-foreground mt-0.5">
                      {col.sublabel}
                      {col.esVirtual ? ' · Proy.' : ''}
                    </div>
                  </th>
                );
              })}
            </tr>

            {/* Fila 2: RESTO (Proyección Libre pastel semántica) */}
            <tr className="bg-card">
              <th className="sticky left-0 z-30 bg-[#f9fafb] dark:bg-[#141418] border-r border-b border-border/70 px-2.5 py-2.5" />
              <th className="sticky left-[96px] sm:left-[112px] z-30 bg-[#f9fafb] dark:bg-[#141418] border-r border-b border-border/70 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Wallet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-sm font-bold text-foreground tracking-tight">Resto</span>
                  <span className="text-[10px] font-medium text-muted-foreground hidden sm:inline">
                    Libre
                  </span>
                </div>
              </th>
              <th className="sticky left-[272px] sm:left-[360px] z-30 bg-[#f9fafb] dark:bg-[#141418] border-r border-b border-border/70 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)]" />
              {columnas.map((col) => {
                const negativo = col.resto < 0;
                const cellStyle = negativo
                  ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 ring-1 ring-inset ring-rose-200/80 dark:ring-rose-800/50'
                  : 'bg-emerald-50/85 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300';
                return (
                  <th
                    key={col.id}
                    title={`Ingreso: ${formatSheetMoney(col.ingresoMonto, moneda)} | Egresos: ${formatSheetMoney(col.totalEgresos, moneda)}${col.totalAdelantado > 0 ? ` | Adelantado (no resta): ${formatSheetMoney(col.totalAdelantado, moneda)}` : ''}`}
                    className={`border-r border-b border-border/70 px-3 py-2.5 text-right text-[13.5px] font-bold tabular-nums whitespace-nowrap ${cellStyle}`}
                  >
                    <span className="text-[11px] font-semibold opacity-75 mr-1">
                      {negativo ? `-${moneda}` : moneda}
                    </span>
                    <span>{formatSheetNumber(col.resto)}</span>
                  </th>
                );
              })}
            </tr>

            {/* Fila 3: INGRESO (editable al clic) */}
            <tr className="bg-card">
              <th className="sticky left-0 z-30 bg-card border-r border-b-2 border-b-border/80 border-r-border/60 px-2.5 py-2" />
              <th className="sticky left-[96px] sm:left-[112px] z-30 bg-card border-r border-b-2 border-b-border/80 border-r-border/60 px-3 py-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <TrendingUp className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span className="text-foreground font-semibold text-[13px]">Ingreso</span>
                </div>
              </th>
              <th className="sticky left-[272px] sm:left-[360px] z-30 bg-card border-r border-b-2 border-b-border/80 border-r-border/60 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)]" />
              {columnas.map((col) => (
                <th
                  key={col.id}
                  className="border-r border-b-2 border-b-border/80 border-r-border/50 p-1 text-right font-semibold tabular-nums bg-card"
                >
                  <button
                    type="button"
                    onClick={() => onEditarIngresoColumna(col)}
                    title={col.esVirtual ? 'Sueldo proyectado · Clic para registrar' : `${col.conceptoIngreso} · Clic para editar`}
                    className="group/ing w-full px-2 py-1 rounded-md flex items-center justify-end gap-1.5 text-[13px] font-semibold text-foreground hover:bg-muted/70 transition cursor-pointer whitespace-nowrap"
                  >
                    <Pencil className="w-3 h-3 text-muted-foreground opacity-0 group-hover/ing:opacity-100 transition-opacity shrink-0" />
                    <span className={col.esVirtual ? 'text-muted-foreground italic font-medium' : ''}>
                      <span className="text-[11px] font-normal text-muted-foreground/70 mr-1">{moneda}</span>
                      {formatSheetNumber(col.ingresoMonto)}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {secciones.length === 0 ? (
              <tr>
                <td
                  colSpan={3 + columnas.length}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  No hay movimientos que coincidan con el rango o filtro seleccionado.
                </td>
              </tr>
            ) : (
              secciones.map((sec) => (
                <PlanillaSeccionGrupo
                  key={sec.id}
                  seccion={sec}
                  columnas={columnas}
                  moneda={moneda}
                  colapsada={Boolean(colapsadas[sec.id])}
                  onToggleColapsar={onToggleColapsar}
                  selectedCellKey={selectedCellKey}
                  onSelectCelda={onSelectCelda}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
