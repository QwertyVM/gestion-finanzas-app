'use client';

import React from 'react';
import type {
  FiltroEstadoPlanilla,
  PlanillaCelda,
  PlanillaColumna,
  PlanillaSeccion,
} from '@/lib/finanzas/planilla-types';
import { PlanillaTablaHeader } from './PlanillaTablaHeader';
import { PlanillaSeccionGrupo } from './PlanillaSeccionGrupo';

interface PlanillaTablaProps {
  columnas: PlanillaColumna[];
  secciones: PlanillaSeccion[];
  moneda: string;
  filtroEstado: FiltroEstadoPlanilla;
  filtroMedio: string;
  busqueda: string;
  hayFiltrosActivos: boolean;
  totalesFiltradosPorColumna: Record<string, number>;
  totalDeudaVentana: number;
  totalDeudaFiltrada: number;
  colapsadas: Record<string, boolean>;
  onToggleColapsar: (id: string) => void;
  selectedCellKey: string | null;
  mutatingCellKey: string | null;
  onSelectCelda: (celda: PlanillaCelda, concepto: string, rect: DOMRect) => void;
  onTogglePagoRapido: (celda: PlanillaCelda) => void;
  onEditarIngresoColumna: (col: PlanillaColumna) => void;
  onScrollTabla: () => void;
}

export function PlanillaTabla({
  columnas,
  secciones,
  moneda,
  filtroEstado,
  filtroMedio,
  busqueda,
  hayFiltrosActivos,
  totalesFiltradosPorColumna,
  totalDeudaVentana,
  totalDeudaFiltrada,
  colapsadas,
  onToggleColapsar,
  selectedCellKey,
  mutatingCellKey,
  onSelectCelda,
  onTogglePagoRapido,
  onEditarIngresoColumna,
  onScrollTabla,
}: PlanillaTablaProps) {
  return (
    <div className="bg-card border border-border/75 rounded-2xl shadow-sm overflow-hidden">
      <div
        onScroll={onScrollTabla}
        className="overflow-x-auto max-h-[calc(100vh-260px)] min-h-[380px] overflow-y-auto"
      >
        <table className="w-full border-collapse text-left">
          <PlanillaTablaHeader
            columnas={columnas}
            moneda={moneda}
            filtroEstado={filtroEstado}
            filtroMedio={filtroMedio}
            busqueda={busqueda}
            hayFiltrosActivos={hayFiltrosActivos}
            totalesFiltradosPorColumna={totalesFiltradosPorColumna}
            totalDeudaVentana={totalDeudaVentana}
            totalDeudaFiltrada={totalDeudaFiltrada}
            onEditarIngresoColumna={onEditarIngresoColumna}
          />

          <tbody>
            {secciones.length === 0 ? (
              <tr>
                <td
                  colSpan={columnas.length + 3}
                  className="py-12 px-4 text-center text-sm text-muted-foreground"
                >
                  <div className="sticky left-0 inline-block">
                    No hay movimientos que coincidan con el rango o filtro seleccionado.
                  </div>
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
                  mutatingCellKey={mutatingCellKey}
                  onSelectCelda={onSelectCelda}
                  onTogglePagoRapido={onTogglePagoRapido}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
