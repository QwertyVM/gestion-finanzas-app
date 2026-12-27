'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatPeriodoLabel } from '@/lib/utils';
import { StatusBadge } from '@/components/common/StatusBadge';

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
        className="flex flex-col items-center gap-1 rounded-xl border border-border/80 bg-surface-subtle p-1"
        title={`Periodo activo: ${fullLabel}${esMesEspecial ? ` (${labelEspecial})` : ''}`}
      >
        <button
          type="button"
          onClick={irMesSiguiente}
          onMouseEnter={prefetchMesSiguiente}
          className="w-full flex justify-center py-0.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-card transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Mes siguiente"
          title="Mes siguiente"
        >
          <ChevronRight className="w-3.5 h-3.5 -rotate-90" />
        </button>

        <div className="text-center leading-none py-0.5" aria-live="polite">
          <span className="text-[10px] font-bold tracking-wide text-foreground block">
            {shortMonth}
          </span>
          <span className="text-[9px] text-muted-foreground font-medium tabular-nums block mt-0.5">
            &apos;{shortYear}
          </span>
        </div>

        <button
          type="button"
          onClick={irMesAnterior}
          onMouseEnter={prefetchMesAnterior}
          disabled={!puedeIrMesAnterior}
          className={`w-full flex justify-center py-0.5 rounded-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            puedeIrMesAnterior
              ? 'text-muted-foreground hover:text-foreground hover:bg-card cursor-pointer'
              : 'text-muted-foreground/40 cursor-not-allowed'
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
    <div className="bg-surface-subtle p-1.5 rounded-xl border border-border/80">
      <div className="flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={irMesAnterior}
          onMouseEnter={prefetchMesAnterior}
          disabled={!puedeIrMesAnterior}
          className={`p-1.5 rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            puedeIrMesAnterior
              ? 'hover:bg-card hover:shadow-2xs text-muted-foreground hover:text-foreground cursor-pointer'
              : 'text-muted-foreground/40 cursor-not-allowed'
          }`}
          title={puedeIrMesAnterior ? 'Mes anterior' : 'Primer mes con registros'}
          aria-label="Mes anterior"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div className="text-center truncate px-1" aria-live="polite">
          <span className="text-xs font-semibold text-foreground capitalize tracking-tight tabular-nums block">
            {fullLabel}
          </span>
          {esMesEspecial && (
            <StatusBadge tone="amber" size="xs" className="mt-1">
              {labelEspecial}
            </StatusBadge>
          )}
        </div>

        <button
          type="button"
          onClick={irMesSiguiente}
          onMouseEnter={prefetchMesSiguiente}
          className="p-1.5 hover:bg-card hover:shadow-2xs text-muted-foreground hover:text-foreground rounded-lg transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Mes siguiente"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
