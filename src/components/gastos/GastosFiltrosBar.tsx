'use client';

import React, { useEffect, useRef } from 'react';
import { Search, X, CheckSquare, Square } from 'lucide-react';

interface GastosFiltrosBarProps {
  filtroEstado: string;
  onFiltroEstadoChange: (estado: string) => void;
  busqueda: string;
  onBusquedaChange: (val: string) => void;
  totalItems: number;
  todosSeleccionados: boolean;
  onToggleSelectAll: () => void;
}

const ESTADOS = [
  { id: 'TODOS', label: 'Todos' },
  { id: 'PENDIENTE', label: 'Por Pagar' },
  { id: 'PAGADO', label: 'Pagados' },
  { id: 'ADELANTADO', label: 'Adelantados' },
] as const;

export function GastosFiltrosBar({
  filtroEstado,
  onFiltroEstadoChange,
  busqueda,
  onBusquedaChange,
  totalItems,
  todosSeleccionados,
  onToggleSelectAll,
}: GastosFiltrosBarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        const tagName = document.activeElement?.tagName.toLowerCase();
        if (
          tagName !== 'input' &&
          tagName !== 'textarea' &&
          !document.activeElement?.getAttribute('contenteditable')
        ) {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
        <div className="inline-flex items-center gap-0.5 bg-muted/60 p-0.5 rounded-xl border border-border/60 overflow-x-auto no-scrollbar max-w-full">
          {ESTADOS.map((est) => {
            const isSelected = filtroEstado === est.id;
            return (
              <button
                key={est.id}
                type="button"
                onClick={() => onFiltroEstadoChange(est.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  isSelected
                    ? 'bg-card text-foreground shadow-2xs font-semibold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {est.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs min-w-0">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Buscar concepto, categoría o tarjeta..."
            value={busqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
            className="w-full pl-8 pr-12 py-1.5 rounded-xl bg-card border border-input text-xs focus:ring-2 focus:ring-ring outline-none text-foreground placeholder:text-muted-foreground transition"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
            {busqueda ? (
              <button
                type="button"
                onClick={() => onBusquedaChange('')}
                className="text-muted-foreground hover:text-foreground p-0.5 cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3 h-3" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-block px-1 text-[9px] font-mono text-muted-foreground/70 bg-muted border border-border/60 rounded">
                /
              </kbd>
            )}
          </div>
        </div>
      </div>

      {totalItems > 0 && (
        <button
          type="button"
          onClick={onToggleSelectAll}
          className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition font-medium self-end sm:self-auto py-1.5 px-2.5 rounded-xl hover:bg-muted/60 cursor-pointer whitespace-nowrap shrink-0"
        >
          {todosSeleccionados ? (
            <>
              <CheckSquare className="w-4 h-4 text-primary" />
              <span>Deseleccionar ({totalItems})</span>
            </>
          ) : (
            <>
              <Square className="w-4 h-4" />
              <span>Seleccionar ({totalItems})</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
