'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, Download, Plus } from 'lucide-react';
import { formatRangoPeriodosLabel } from './helpers';

interface PlanillaHeaderToolbarProps {
  inicio: string;
  meses: 3 | 6 | 12;
  onChangeMeses: (m: 3 | 6 | 12) => void;
  onNavegar: (delta: number) => void;
  onIrHoy: () => void;
  onExportCsv: () => void;
  onNuevoRegistro: () => void;
}

export function PlanillaHeaderToolbar({
  inicio,
  meses,
  onChangeMeses,
  onNavegar,
  onIrHoy,
  onExportCsv,
  onNuevoRegistro,
}: PlanillaHeaderToolbarProps) {
  const rangoLabel = formatRangoPeriodosLabel(inicio, meses);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground leading-tight">
          Hoja de Control
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Flujo matricial por sueldo e ingresos extraordinarios.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center bg-card border border-border/75 rounded-xl p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => onNavegar(-1)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition cursor-pointer"
            title="Mes anterior"
            aria-label="Mes anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2.5 text-xs font-semibold text-foreground min-w-[116px] text-center select-none tabular-nums">
            {rangoLabel}
          </span>
          <button
            type="button"
            onClick={() => onNavegar(1)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition cursor-pointer"
            title="Mes siguiente"
            aria-label="Mes siguiente"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onIrHoy}
          className="h-8 px-2.5 rounded-xl border border-border/75 bg-card text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition cursor-pointer shadow-sm"
        >
          Hoy
        </button>

        <div className="inline-flex items-center bg-muted/60 p-0.5 rounded-xl border border-border/50">
          {([3, 6, 12] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onChangeMeses(m)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                meses === m
                  ? 'bg-card text-foreground shadow-sm'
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
          className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl border border-border/75 bg-card text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition cursor-pointer shadow-sm"
          title="Exportar matriz visible a CSV"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">CSV</span>
        </button>

        <button
          type="button"
          onClick={onNuevoRegistro}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl bg-foreground text-background text-xs font-semibold hover:opacity-90 transition cursor-pointer shadow-sm"
          title="Registrar nuevo gasto, ingreso o compromiso"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nuevo</span>
        </button>
      </div>
    </div>
  );
}
