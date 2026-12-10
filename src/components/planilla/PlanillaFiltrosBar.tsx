'use client';

import React from 'react';
import {
  ChevronsDownUp,
  ChevronsUpDown,
  CreditCard,
  Layers,
  RotateCcw,
  Search,
  Tag,
  X,
} from 'lucide-react';
import type {
  AgrupacionPlanilla,
  FiltroEstadoPlanilla,
  PlanillaConteoEstados,
} from '@/lib/finanzas/planilla-types';
import { PlanillaEstadoFilterPills } from './PlanillaEstadoFilterPills';

interface PlanillaFiltrosBarProps {
  agruparPor: AgrupacionPlanilla;
  onChangeAgruparPor: (g: AgrupacionPlanilla) => void;
  filtroEstado: FiltroEstadoPlanilla;
  onChangeFiltroEstado: (e: FiltroEstadoPlanilla) => void;
  conteoEstados: PlanillaConteoEstados;
  busqueda: string;
  onChangeBusqueda: (v: string) => void;
  filtroMedio: string;
  onChangeFiltroMedio: (v: string) => void;
  mediosDisponibles: string[];
  estanTodasColapsadas: boolean;
  onToggleColapsarTodas: () => void;
  hayFiltrosActivos: boolean;
  onLimpiarFiltros: () => void;
}

export function PlanillaFiltrosBar({
  agruparPor,
  onChangeAgruparPor,
  filtroEstado,
  onChangeFiltroEstado,
  conteoEstados,
  busqueda,
  onChangeBusqueda,
  filtroMedio,
  onChangeFiltroMedio,
  mediosDisponibles,
  estanTodasColapsadas,
  onToggleColapsarTodas,
  hayFiltrosActivos,
  onLimpiarFiltros,
}: PlanillaFiltrosBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border/75 rounded-xl px-3 py-2 shadow-sm">
      {/* Izquierda: Estado + Medio de pago + Agrupar */}
      <div className="flex flex-wrap items-center gap-2">
        <PlanillaEstadoFilterPills
          filtroEstado={filtroEstado}
          onChangeFiltroEstado={onChangeFiltroEstado}
          conteo={conteoEstados}
        />

        {mediosDisponibles.length > 1 && (
          <div className="relative inline-flex items-center">
            <CreditCard className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 pointer-events-none" />
            <select
              value={filtroMedio}
              onChange={(e) => onChangeFiltroMedio(e.target.value)}
              aria-label="Filtrar por medio de pago"
              className={`h-8 pl-8 pr-7 rounded-lg text-xs font-medium border transition cursor-pointer appearance-none focus:outline-none focus:ring-1 focus:ring-ring ${
                filtroMedio !== 'TODOS'
                  ? 'bg-sky-50/80 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800/60 text-sky-800 dark:text-sky-200 font-semibold'
                  : 'bg-muted/40 border-border/60 text-foreground hover:bg-muted/70'
              }`}
            >
              <option value="TODOS">Todos los medios</option>
              {mediosDisponibles.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2 text-[10px] text-muted-foreground">
              ▾
            </span>
          </div>
        )}

        <div className="inline-flex items-center bg-muted/60 p-0.5 rounded-lg border border-border/50">
          <button
            type="button"
            onClick={() => onChangeAgruparPor('CLASIFICACION')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition cursor-pointer ${
              agruparPor === 'CLASIFICACION'
                ? 'bg-card text-foreground shadow-sm font-semibold'
                : 'text-muted-foreground hover:text-foreground font-medium'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tipo</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeAgruparPor('CATEGORIA')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition cursor-pointer ${
              agruparPor === 'CATEGORIA'
                ? 'bg-card text-foreground shadow-sm font-semibold'
                : 'text-muted-foreground hover:text-foreground font-medium'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Categoría</span>
          </button>
        </div>

        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={onLimpiarFiltros}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/70 transition cursor-pointer"
            title="Restablecer todos los filtros"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Limpiar</span>
          </button>
        )}
      </div>

      {/* Derecha: Resumir + Buscador */}
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <button
          type="button"
          onClick={onToggleColapsarTodas}
          className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-border/60 bg-muted/30 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/70 transition cursor-pointer shrink-0"
          title={estanTodasColapsadas ? 'Expandir todas las secciones' : 'Colapsar para ver solo subtotales'}
        >
          {estanTodasColapsadas ? (
            <>
              <ChevronsUpDown className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Expandir</span>
            </>
          ) : (
            <>
              <ChevronsDownUp className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Resumir</span>
            </>
          )}
        </button>

        <div className="relative flex-1 sm:w-48 lg:w-56">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => onChangeBusqueda(e.target.value)}
            placeholder="Buscar concepto..."
            className="w-full h-8 pl-8 pr-7 rounded-lg bg-muted/40 border border-border/60 text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-1 focus:ring-ring focus:bg-card transition"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => onChangeBusqueda('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
