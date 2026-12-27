'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, Download, Plus } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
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
    <PageHeader
      title="Hoja de Control"
      description="Flujo matricial por sueldo e ingresos extraordinarios."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center bg-card border border-border/80 rounded-xl p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => onNavegar(-1)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition cursor-pointer"
              title="Mes anterior"
              aria-label="Mes anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs font-semibold text-foreground min-w-[116px] text-center select-none money-value">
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

          <button type="button" onClick={onIrHoy} className="btn-secondary h-8 px-2.5">
            Hoy
          </button>

          <div className="inline-flex items-center bg-muted/70 p-0.5 rounded-xl border border-border/60">
            {([3, 6, 12] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChangeMeses(m)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  meses === m
                    ? 'bg-card text-foreground shadow-2xs ring-1 ring-border/70'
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
            className="btn-secondary h-8 px-2.5"
            title="Exportar matriz visible a CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button
            type="button"
            onClick={onNuevoRegistro}
            className="btn-primary h-8 px-3"
            title="Registrar nuevo gasto, ingreso o compromiso"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo</span>
          </button>
        </div>
      }
    />
  );
}
