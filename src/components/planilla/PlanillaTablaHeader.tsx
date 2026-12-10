'use client';

import React from 'react';
import { ArrowDownRight, Pencil, Sparkles, TrendingUp, Wallet } from 'lucide-react';
import type { FiltroEstadoPlanilla, PlanillaColumna } from '@/lib/finanzas/planilla-types';
import { formatSheetMoney, formatSheetNumber } from './helpers';
import { PlanillaEstadoResumenRow } from './PlanillaEstadoResumenRow';

interface PlanillaTablaHeaderProps {
  columnas: PlanillaColumna[];
  moneda: string;
  filtroEstado: FiltroEstadoPlanilla;
  filtroMedio: string;
  busqueda: string;
  hayFiltrosActivos: boolean;
  totalesFiltradosPorColumna: Record<string, number>;
  totalDeudaPendiente: number;
  totalDeudaFiltrada: number;
  onEditarIngresoColumna: (col: PlanillaColumna) => void;
}

const SHADOW_SM =
  'shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)] md:shadow-none md:dark:shadow-none';
const SHADOW_MD =
  'shadow-[4px_0_8px_-4px_rgba(0,0,0,0.08)] dark:shadow-[4px_0_8px_-4px_rgba(0,0,0,0.45)]';

export function PlanillaTablaHeader({
  columnas,
  moneda,
  filtroEstado,
  filtroMedio,
  busqueda,
  hayFiltrosActivos,
  totalesFiltradosPorColumna,
  totalDeudaPendiente,
  totalDeudaFiltrada,
  onEditarIngresoColumna,
}: PlanillaTablaHeaderProps) {
  return (
    <thead className="sticky top-0 z-20">
      {/* Fila 1: Periodos e ingresos extraordinarios */}
      <tr className="bg-zinc-100 dark:bg-zinc-900 text-muted-foreground">
        <th className="hidden sm:table-cell sticky left-0 z-30 w-[108px] min-w-[108px] bg-zinc-100 dark:bg-zinc-900 border-r border-b border-border/70 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider">
          Medio
        </th>
        <th className={`sticky left-0 sm:left-[108px] z-30 w-[156px] min-w-[156px] sm:w-[236px] sm:min-w-[236px] bg-zinc-100 dark:bg-zinc-900 border-r border-b border-border/70 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider ${SHADOW_SM}`}>
          Concepto
        </th>
        <th
          title="Saldo total pendiente por cancelar en préstamos y compras en cuotas (todas las cuotas futuras)"
          className={`hidden md:table-cell sticky left-[344px] z-30 w-[118px] min-w-[118px] bg-zinc-100 dark:bg-zinc-900 border-r border-b border-border/70 px-2.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-right ${SHADOW_MD}`}
        >
          Por cancelar
        </th>
        {columnas.map((col) => {
          const esExtra = col.tipoIngreso !== 'SUELDO';
          const headerAccent = esExtra
            ? 'bg-amber-50 dark:bg-[#231d11] text-amber-900 dark:text-amber-200 border-t-2 border-t-amber-400'
            : col.esPeriodoActual
            ? 'bg-sky-50 dark:bg-[#101c28] text-sky-900 dark:text-sky-200 border-t-2 border-t-sky-500'
            : 'bg-zinc-100 dark:bg-zinc-900 text-foreground';
          return (
            <th key={col.id} className={`min-w-[126px] border-r border-b border-border/50 px-2.5 py-2 text-center align-middle ${headerAccent}`}>
              <div className="flex items-center justify-center gap-1 text-xs font-semibold tracking-wide uppercase">
                {esExtra && <Sparkles className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />}
                {col.esPeriodoActual && <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />}
                <span>{col.label}</span>
              </div>
              <div className="text-[10px] font-normal text-muted-foreground mt-0.5">
                {col.sublabel}{col.esVirtual ? ' · Proy.' : ''}
              </div>
            </th>
          );
        })}
      </tr>

      {/* Fila 2: INGRESO (editable al clic) */}
      <tr className="bg-card">
        <th className="hidden sm:table-cell sticky left-0 z-30 bg-card border-r border-b border-border/50 px-3 py-1.5" />
        <th className={`sticky left-0 sm:left-[108px] z-30 bg-card border-r border-b border-border/50 px-3 py-1.5 ${SHADOW_SM}`}>
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <TrendingUp className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>Ingreso</span>
          </div>
        </th>
        <th className={`hidden md:table-cell sticky left-[344px] z-30 bg-card border-r border-b border-border/50 px-2.5 py-1.5 ${SHADOW_MD}`} />
        {columnas.map((col) => (
          <th key={col.id} className="border-r border-b border-border/40 p-1 text-right font-semibold tabular-nums bg-card">
            <button
              type="button"
              onClick={() => onEditarIngresoColumna(col)}
              title={col.esVirtual ? `Sueldo proyectado (${col.periodo}) · Clic para registrar` : `${col.conceptoIngreso} · Clic para editar`}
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

      {/* Fila 3: EGRESOS EFECTIVOS + Saldo total de deuda en columna Por cancelar */}
      <tr className="bg-card">
        <th className="hidden sm:table-cell sticky left-0 z-30 bg-card border-r border-b border-border/50 px-3 py-1.5" />
        <th className={`sticky left-0 sm:left-[108px] z-30 bg-card border-r border-b border-border/50 px-3 py-1.5 ${SHADOW_SM}`}>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <ArrowDownRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span>Egresos</span>
          </div>
        </th>
        <th
          title="Deuda total pendiente en préstamos y compras en cuotas"
          className={`hidden md:table-cell sticky left-[344px] z-30 bg-card border-r border-b border-border/50 px-2.5 py-1.5 text-right text-xs tabular-nums whitespace-nowrap ${SHADOW_MD}`}
        >
          {totalDeudaPendiente > 0 ? (
            <span className="font-semibold text-foreground/85">
              <span className="text-[10px] font-normal text-muted-foreground mr-1">{moneda}</span>
              {formatSheetNumber(totalDeudaPendiente)}
            </span>
          ) : (
            <span className="text-muted-foreground/30 font-normal">—</span>
          )}
        </th>
        {columnas.map((col) => {
          const tieneAdelanto = col.totalAdelantado > 0;
          const tooltipEgreso = tieneAdelanto
            ? `Egreso efectivo: ${formatSheetMoney(col.egresoEfectivo, moneda)} | Bruto: ${formatSheetMoney(col.totalEgresos, moneda)} | Adelantado (no resta): ${formatSheetMoney(col.totalAdelantado, moneda)}`
            : `Total egresos: ${formatSheetMoney(col.egresoEfectivo, moneda)} | Pagado: ${formatSheetMoney(col.totalPagado, moneda)} | Pendiente: ${formatSheetMoney(col.totalPendiente, moneda)}`;
          return (
            <th key={col.id} title={tooltipEgreso} className="border-r border-b border-border/40 px-3 py-1.5 text-right text-xs font-medium tabular-nums bg-card text-muted-foreground whitespace-nowrap">
              <div>
                <span className="text-[10px] font-normal opacity-70 mr-1">{moneda}</span>
                <span className="text-foreground/85 font-semibold">{formatSheetNumber(col.egresoEfectivo)}</span>
              </div>
              {tieneAdelanto && (
                <div className="text-[10px] font-medium text-violet-600 dark:text-violet-400 leading-tight mt-0.5">
                  +{formatSheetNumber(col.totalAdelantado)} adel.
                </div>
              )}
            </th>
          );
        })}
      </tr>

      {/* Fila 4: RESTO LIBRE */}
      <tr className="bg-zinc-50 dark:bg-zinc-900">
        <th className="hidden sm:table-cell sticky left-0 z-30 bg-zinc-50 dark:bg-zinc-900 border-r border-b-2 border-b-border/80 border-r-border/60 px-3 py-2" />
        <th className={`sticky left-0 sm:left-[108px] z-30 bg-zinc-50 dark:bg-zinc-900 border-r border-b-2 border-b-border/80 border-r-border/60 px-3 py-2 ${SHADOW_SM}`}>
          <div className="flex items-center gap-2">
            <Wallet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-[13px] font-bold text-foreground tracking-tight">Resto libre</span>
          </div>
        </th>
        <th className={`hidden md:table-cell sticky left-[344px] z-30 bg-zinc-50 dark:bg-zinc-900 border-r border-b-2 border-b-border/80 border-r-border/60 px-2.5 py-2 text-right ${SHADOW_MD}`}>
          {totalDeudaPendiente > 0 && (
            <span className="text-[10px] font-medium text-muted-foreground">Deuda total</span>
          )}
        </th>
        {columnas.map((col) => {
          const negativo = col.resto < 0;
          const cellStyle = negativo
            ? 'bg-rose-50 dark:bg-[#2a1218] text-rose-700 dark:text-rose-300'
            : 'bg-emerald-50 dark:bg-[#0e211a] text-emerald-800 dark:text-emerald-300';
          return (
            <th
              key={col.id}
              title={`Ingreso: ${formatSheetMoney(col.ingresoMonto, moneda)} − Egreso efectivo: ${formatSheetMoney(col.egresoEfectivo, moneda)} = Resto: ${formatSheetMoney(col.resto, moneda)}${col.totalPendiente > 0 ? ` | Falta pagar: ${formatSheetMoney(col.totalPendiente, moneda)}` : ''}`}
              className={`border-r border-b-2 border-b-border/80 border-r-border/50 px-3 py-2 text-right tabular-nums whitespace-nowrap ${cellStyle}`}
            >
              <div className="text-[13.5px] font-bold leading-tight">
                <span className="text-[11px] font-semibold opacity-75 mr-1">{negativo ? `-${moneda}` : moneda}</span>
                <span>{formatSheetNumber(col.resto)}</span>
              </div>
              <div className="mt-0.5 flex items-center justify-end gap-1.5 text-[10px] font-medium opacity-80 leading-tight">
                {col.ingresoMonto > 0 && <span>{col.porcentajeLibre.toFixed(0)}% libre</span>}
                {col.totalPendiente > 0 && (
                  <span className="text-amber-700 dark:text-amber-300">· Falta {formatSheetNumber(col.totalPendiente)}</span>
                )}
              </div>
            </th>
          );
        })}
      </tr>

      <PlanillaEstadoResumenRow
        filtroEstado={filtroEstado}
        filtroMedio={filtroMedio}
        busqueda={busqueda}
        hayFiltrosActivos={hayFiltrosActivos}
        totalesFiltradosPorColumna={totalesFiltradosPorColumna}
        totalDeudaFiltrada={totalDeudaFiltrada}
        columnas={columnas}
        moneda={moneda}
      />
    </thead>
  );
}
