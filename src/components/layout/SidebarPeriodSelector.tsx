'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatPeriodoLabel } from '@/lib/utils';

interface SidebarPeriodSelectorProps {
  periodo: string;
  puedeIrMesAnterior: boolean;
  irMesAnterior: () => void;
  irMesSiguiente: () => void;
  prefetchMesAnterior: () => void;
  prefetchMesSiguiente: () => void;
  esMesEspecial: boolean;
  labelEspecial: string;
  collapsed?: boolean;
}

export function SidebarPeriodSelector({
  periodo,
  puedeIrMesAnterior,
  irMesAnterior,
  irMesSiguiente,
  prefetchMesAnterior,
  prefetchMesSiguiente,
  esMesEspecial,
  labelEspecial,
  collapsed = false,
}: SidebarPeriodSelectorProps) {
  const fullLabel = formatPeriodoLabel(periodo);
  const shortMonth = fullLabel.slice(0, 3).toUpperCase();
  const shortYear = periodo.split('-')[0]?.slice(2) || '';

  if (collapsed) {
    return (
      <div
        className="flex flex-col items-center gap-1 rounded-xl border border-border/70 bg-muted/40 p-1"
        title={`Periodo activo: ${fullLabel}${esMesEspecial ? ` (${labelEspecial})` : ''}`}
      >
        <button
          type="button"
          onClick={irMesSiguiente}
          onMouseEnter={prefetchMesSiguiente}
          className="w-full flex justify-center py-0.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-card transition cursor-pointer"
          aria-label="Mes siguiente"
          title="Mes siguiente"
        >
          <ChevronRight className="w-3.5 h-3.5 -rotate-90" />
        </button>

        <div className="text-center leading-none py-0.5">
          <span className="text-[10px] font-bold tracking-wide text-foreground block">
            {shortMonth}
          </span>
          <span className="text-[9px] text-muted-foreground font-medium block mt-0.5">
            &apos;{shortYear}
          </span>
        </div>

        <button
          type="button"
          onClick={irMesAnterior}
          onMouseEnter={prefetchMesAnterior}
          disabled={!puedeIrMesAnterior}
          className={`w-full flex justify-center py-0.5 rounded-md transition ${
            puedeIrMesAnterior
              ? 'text-muted-foreground hover:text-foreground hover:bg-card cursor-pointer'
              : 'text-muted-foreground/30 cursor-not-allowed opacity-40'
          }`}
          aria-label="Mes anterior"
          title={puedeIrMesAnterior ? 'Mes anterior' : 'Primer mes con registros'}
        >
          <ChevronLeft className="w-3.5 h-3.5 -rotate-90" />
        </button>
      </div>
    );
  }

  return (
    <div className="bg-muted/45 p-1.5 rounded-xl border border-border/70">
      <div className="flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={irMesAnterior}
          onMouseEnter={prefetchMesAnterior}
          disabled={!puedeIrMesAnterior}
          className={`p-1.5 rounded-lg transition ${
            puedeIrMesAnterior
              ? 'hover:bg-card hover:shadow-2xs text-muted-foreground hover:text-foreground cursor-pointer'
              : 'text-muted-foreground/30 cursor-not-allowed opacity-40'
          }`}
          title={puedeIrMesAnterior ? 'Mes anterior' : 'Primer mes con registros'}
          aria-label="Mes anterior"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div className="text-center truncate px-1">
          <span className="text-xs font-semibold text-foreground capitalize tracking-tight block">
            {fullLabel}
          </span>
          {esMesEspecial && (
            <span className="inline-block mt-0.5 px-1.5 py-px rounded-full text-[10px] font-medium bg-amber-500/12 text-amber-700 dark:text-amber-300">
              {labelEspecial}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={irMesSiguiente}
          onMouseEnter={prefetchMesSiguiente}
          className="p-1.5 hover:bg-card hover:shadow-2xs text-muted-foreground hover:text-foreground rounded-lg transition cursor-pointer"
          title="Mes siguiente"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
