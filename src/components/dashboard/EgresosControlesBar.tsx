'use client';

import React, { useRef, useEffect } from 'react';
import { Search, CheckSquare, Square, Wallet, ChevronsUpDown, X } from 'lucide-react';
import { EgresosFiltroPills, type EstadoFiltroEgreso } from './EgresosFiltroPills';

interface EgresosControlesBarProps {
  filtroEstado: EstadoFiltroEgreso;
  onSelectFiltroEstado: (f: EstadoFiltroEgreso) => void;
  filtroFuenteIngreso?: string;
  onSelectFiltroFuenteIngreso?: (f: string) => void;
  ingresosMes?: any[];
  conteoPendiente: number;
  conteoAdelantado: number;
  conteoPagado: number;
  conteoTotal: number;
  isAllSelected: boolean;
  onToggleSelectAll: () => void;
  hasItems: boolean;
  busquedaTexto?: string;
  onBuscarTexto?: (texto: string) => void;
  onToggleColapsarTodas?: (colapsar: boolean) => void;
  estanTodasColapsadas?: boolean;
}

export function EgresosControlesBar({
  filtroEstado,
  onSelectFiltroEstado,
  filtroFuenteIngreso = 'TODOS',
  onSelectFiltroFuenteIngreso,
  ingresosMes = [],
  conteoPendiente,
  conteoAdelantado,
  conteoPagado,
  conteoTotal,
  isAllSelected,
  onToggleSelectAll,
  hasItems,
  busquedaTexto = '',
  onBuscarTexto,
  onToggleColapsarTodas,
  estanTodasColapsadas = false,
}: EgresosControlesBarProps) {
  const tieneMultiplesIngresos = ingresosMes.length > 1 && !!onSelectFiltroFuenteIngreso;
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        const tagName = (document.activeElement as HTMLElement)?.tagName;
        if (tagName !== 'INPUT' && tagName !== 'TEXTAREA') {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <EgresosFiltroPills
          filtroEstado={filtroEstado}
          onSelectFiltroEstado={onSelectFiltroEstado}
          conteoPendiente={conteoPendiente}
          conteoAdelantado={conteoAdelantado}
          conteoPagado={conteoPagado}
          conteoTotal={conteoTotal}
        />

        {onBuscarTexto && (
          <div className="relative flex-1 max-w-full md:max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchInputRef}
              type="text"
              value={busquedaTexto}
              onChange={(e) => onBuscarTexto(e.target.value)}
              placeholder="Buscar gasto, tarjeta... (Presiona /)"
              className="w-full pl-8 pr-11 py-1.5 rounded-xl bg-background hover:bg-card border border-border/80 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 shadow-2xs transition"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {busquedaTexto ? (
                <button
                  type="button"
                  onClick={() => onBuscarTexto('')}
                  className="p-0.5 text-muted-foreground hover:text-foreground rounded-md cursor-pointer"
                  title="Limpiar búsqueda"
                >
                  <X className="w-3 h-3" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-block text-[10px] font-mono text-muted-foreground/70 border border-border/60 rounded px-1 bg-muted/40">
                  /
                </kbd>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-border/50 text-xs flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {tieneMultiplesIngresos && (
            <div className="flex items-center gap-1.5 bg-surface-subtle px-2.5 py-1.5 rounded-xl border border-border/70 text-xs">
              <Wallet className="w-3.5 h-3.5 text-pastel-amber-fg" />
              <select
                value={filtroFuenteIngreso}
                onChange={(e) => onSelectFiltroFuenteIngreso?.(e.target.value)}
                className="bg-transparent text-foreground text-xs font-medium focus:outline-none cursor-pointer"
                title="Filtrar por fuente de pago asignada"
              >
                <option value="TODOS" className="bg-popover text-popover-foreground">
                  Todas las fuentes
                </option>
                {ingresosMes.map((ing) => (
                  <option key={ing.id} value={ing.id} className="bg-popover text-popover-foreground">
                    {ing.concepto}
                  </option>
                ))}
              </select>
            </div>
          )}

          {busquedaTexto && (
            <span className="text-[11px] font-medium text-muted-foreground bg-muted/60 px-2.5 py-1 rounded-xl border border-border/50">
              Coincidencias:{' '}
              <strong className="text-foreground money-value">{conteoTotal}</strong>
            </span>
          )}

          {onToggleColapsarTodas && (
            <button
              type="button"
              onClick={() => onToggleColapsarTodas(!estanTodasColapsadas)}
              className="btn-secondary px-2.5 py-1.5"
              title={
                estanTodasColapsadas
                  ? 'Expandir todas las secciones'
                  : 'Colapsar todas las secciones'
              }
            >
              <ChevronsUpDown className="w-3.5 h-3.5 text-muted-foreground" />
              <span>{estanTodasColapsadas ? 'Expandir todo' : 'Colapsar todo'}</span>
            </button>
          )}
        </div>

        {hasItems && (
          <button
            type="button"
            onClick={onToggleSelectAll}
            className={`text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all active:scale-98 cursor-pointer shadow-2xs ${
              isAllSelected
                ? 'bg-primary text-primary-foreground border-primary font-semibold'
                : 'bg-card text-muted-foreground hover:text-foreground border-border/80 hover:bg-muted/60 font-medium'
            }`}
          >
            {isAllSelected ? (
              <CheckSquare className="w-3.5 h-3.5" />
            ) : (
              <Square className="w-3.5 h-3.5" />
            )}
            <span>{isAllSelected ? 'Deseleccionar' : 'Seleccionar todo'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
