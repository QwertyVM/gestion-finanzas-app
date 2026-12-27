'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { formatPeriodoLabel } from '@/lib/utils';
import { useFinanzas } from '@/context/FinanzasContext';
import { StatusBadge } from '@/components/common/StatusBadge';

interface HeroPeriodoNavProps {
  periodo: string;
  irMesAnterior: () => void;
  irMesSiguiente: () => void;
  puedeIrMesAnterior?: boolean;
  esMesEspecial?: boolean;
  labelEspecial?: string;
}

export function HeroPeriodoNav({
  periodo,
  irMesAnterior,
  irMesSiguiente,
  puedeIrMesAnterior = true,
  esMesEspecial = false,
  labelEspecial,
}: HeroPeriodoNavProps) {
  const { prefetchMesAnterior, prefetchMesSiguiente } = useFinanzas();
  const mesLabel = formatPeriodoLabel(periodo);

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="inline-flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={irMesAnterior}
          onMouseEnter={prefetchMesAnterior}
          disabled={!puedeIrMesAnterior}
          className={`w-8 h-8 rounded-xl flex items-center justify-center border transition active:scale-95 cursor-pointer shadow-2xs ${
            puedeIrMesAnterior
              ? 'border-border/80 bg-card hover:bg-muted text-foreground'
              : 'border-border/40 text-muted-foreground/30 cursor-not-allowed opacity-40'
          }`}
          title={puedeIrMesAnterior ? 'Mes anterior' : 'Primer mes con registros'}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <h1 className="text-base sm:text-xl font-bold tracking-tight text-foreground capitalize">
          Fin de {mesLabel}
        </h1>

        <button
          type="button"
          onClick={irMesSiguiente}
          onMouseEnter={prefetchMesSiguiente}
          className="w-8 h-8 rounded-xl flex items-center justify-center border border-border/80 bg-card hover:bg-muted text-foreground transition active:scale-95 cursor-pointer shadow-2xs"
          title="Mes siguiente"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 mt-1 flex-wrap justify-center">
        <span className="text-[11px] text-muted-foreground font-medium">
          Evaluación de compromisos y saldo proyectado al cierre
        </span>
        {esMesEspecial && labelEspecial && (
          <StatusBadge tone="amber" size="xs">
            <Sparkles className="w-3 h-3" />
            <span>{labelEspecial}</span>
          </StatusBadge>
        )}
      </div>
    </div>
  );
}
