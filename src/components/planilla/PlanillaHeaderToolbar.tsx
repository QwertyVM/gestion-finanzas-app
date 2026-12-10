'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, Download, Plus, Table2 } from 'lucide-react';
import type { AgrupacionPlanilla } from '@/lib/finanzas/planilla-types';
import { formatRangoPeriodosLabel } from './helpers';
import { PlanillaFiltrosBar } from './PlanillaFiltrosBar';

interface PlanillaHeaderToolbarProps {
  inicio: string;
  meses: 3 | 6 | 12;
  onChangeMeses: (m: 3 | 6 | 12) => void;
  onNavegar: (delta: number) => void;
  onIrHoy: () => void;
  agruparPor: AgrupacionPlanilla;
  onChangeAgruparPor: (g: AgrupacionPlanilla) => void;
  busqueda: string;
  onChangeBusqueda: (v: string) => void;
  filtroMedio: string;
  onChangeFiltroMedio: (v: string) => void;
  mediosDisponibles: string[];
  estanTodasColapsadas: boolean;
  onToggleColapsarTodas: () => void;
  onExportCsv: () => void;
  onNuevoRegistro: () => void;
}

export function PlanillaHeaderToolbar({
  inicio,
  meses,
  onChangeMeses,
  onNavegar,
  onIrHoy,
  agruparPor,
  onChangeAgruparPor,
  busqueda,
  onChangeBusqueda,
  filtroMedio,
  onChangeFiltroMedio,
  mediosDisponibles,
  estanTodasColapsadas,
  onToggleColapsarTodas,
  onExportCsv,
  onNuevoRegistro,
}: PlanillaHeaderToolbarProps) {
  const rangoLabel = formatRangoPeriodosLabel(inicio, meses);

  return (
    <div className="space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200/70 dark:border-sky-800/60 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
            <Table2 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground leading-tight">
              Hoja de Control
            </h1>
            <p className="text-xs text-muted-foreground">
              Proyección multi-periodo con columnas independientes para sueldo, gratificación y utilidades.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center bg-card border border-border/70 rounded-xl p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => onNavegar(-1)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition cursor-pointer"
              title="Mes anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs font-semibold text-foreground min-w-[116px] text-center select-none">
              {rangoLabel}
            </span>
            <button
              type="button"
              onClick={() => onNavegar(1)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition cursor-pointer"
              title="Mes siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onIrHoy}
            className="h-8 px-2.5 rounded-xl border border-border/70 bg-card text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition cursor-pointer"
          >
            Hoy
          </button>

          <div className="inline-flex items-center bg-muted/60 p-0.5 rounded-xl border border-border/40">
            {([3, 6, 12] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChangeMeses(m)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  meses === m
                    ? 'bg-card text-foreground shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {m}M
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl border border-border/70 bg-card text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition cursor-pointer"
            title="Exportar matriz visible a CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button
            type="button"
            onClick={onNuevoRegistro}
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-xl bg-foreground text-background text-xs font-medium hover:opacity-90 active:scale-[0.98] transition cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Nuevo</span>
          </button>
        </div>
      </div>

      <PlanillaFiltrosBar
        agruparPor={agruparPor}
        onChangeAgruparPor={onChangeAgruparPor}
        busqueda={busqueda}
        onChangeBusqueda={onChangeBusqueda}
        filtroMedio={filtroMedio}
        onChangeFiltroMedio={onChangeFiltroMedio}
        mediosDisponibles={mediosDisponibles}
        estanTodasColapsadas={estanTodasColapsadas}
        onToggleColapsarTodas={onToggleColapsarTodas}
      />
    </div>
  );
}
