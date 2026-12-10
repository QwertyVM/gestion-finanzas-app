'use client';

import React from 'react';
import { ChevronsDownUp, ChevronsUpDown, Layers, Search, Tag, X } from 'lucide-react';
import type { AgrupacionPlanilla } from '@/lib/finanzas/planilla-types';

interface PlanillaFiltrosBarProps {
  agruparPor: AgrupacionPlanilla;
  onChangeAgruparPor: (g: AgrupacionPlanilla) => void;
  busqueda: string;
  onChangeBusqueda: (v: string) => void;
  filtroMedio: string;
  onChangeFiltroMedio: (v: string) => void;
  mediosDisponibles: string[];
  estanTodasColapsadas: boolean;
  onToggleColapsarTodas: () => void;
}

export function PlanillaFiltrosBar({
  agruparPor,
  onChangeAgruparPor,
  busqueda,
  onChangeBusqueda,
  filtroMedio,
  onChangeFiltroMedio,
  mediosDisponibles,
  estanTodasColapsadas,
  onToggleColapsarTodas,
}: PlanillaFiltrosBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 bg-card border border-border/70 rounded-xl px-3.5 py-2 shadow-2xs">
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Agrupar */}
        <div className="inline-flex items-center bg-muted/60 p-0.5 rounded-lg border border-border/40">
          <button
            type="button"
            onClick={() => onChangeAgruparPor('CLASIFICACION')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition cursor-pointer ${
              agruparPor === 'CLASIFICACION'
                ? 'bg-card text-foreground shadow-2xs font-semibold'
                : 'text-muted-foreground hover:text-foreground font-medium'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Clasificación
          </button>
          <button
            type="button"
            onClick={() => onChangeAgruparPor('CATEGORIA')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition cursor-pointer ${
              agruparPor === 'CATEGORIA'
                ? 'bg-card text-foreground shadow-2xs font-semibold'
                : 'text-muted-foreground hover:text-foreground font-medium'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            Categoría / Tag
          </button>
        </div>

        {/* Filtro por Medio de Pago */}
        {mediosDisponibles.length > 1 && (
          <div className="flex items-center gap-1 pl-2.5 border-l border-border/60">
            {['TODOS', ...mediosDisponibles].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChangeFiltroMedio(m)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                  filtroMedio === m
                    ? 'bg-foreground text-background shadow-2xs'
                    : 'bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {m === 'TODOS' ? 'Todos' : m}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Derecha: Colapsar todas + Buscador */}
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

        <div className="relative flex-1 sm:w-56">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => onChangeBusqueda(e.target.value)}
            placeholder="Filtrar concepto..."
            className="w-full h-8 pl-8 pr-7 rounded-lg bg-muted/40 border border-border/60 text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-1 focus:ring-ring focus:bg-card transition"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => onChangeBusqueda('')}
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
