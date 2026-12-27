'use client';

import React from 'react';
import { Check } from 'lucide-react';

interface CuotaTarjetaAccionesProps {
  id: string;
  estado: string;
  isLoading: boolean;
  onToggleEstado: (gastoId: string, nuevoEstado: string) => void;
}

export function CuotaTarjetaAcciones({
  id,
  estado,
  isLoading,
  onToggleEstado,
}: CuotaTarjetaAccionesProps) {
  const isPagado = estado === 'PAGADO';
  const isAdelantado = estado === 'ADELANTADO';

  return (
    <div
      className="flex items-center justify-end gap-1.5 whitespace-nowrap"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => onToggleEstado(id, isAdelantado ? 'PENDIENTE' : 'ADELANTADO')}
        disabled={isLoading}
        className={`h-6.5 px-2 rounded-lg text-[11px] transition font-medium cursor-pointer ${
          isAdelantado
            ? 'bg-pastel-lavender-bg text-pastel-lavender-fg font-semibold'
            : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
        }`}
        title="Marcar Adelantado"
      >
        {isAdelantado ? 'Adelantado' : 'Adelantar'}
      </button>

      <button
        type="button"
        onClick={() => onToggleEstado(id, isPagado ? 'PENDIENTE' : 'PAGADO')}
        disabled={isLoading}
        className={`h-6.5 px-2.5 rounded-lg text-[11px] font-semibold transition inline-flex items-center gap-1 cursor-pointer ${
          isPagado
            ? 'bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border hover:opacity-90'
            : 'bg-primary text-primary-foreground hover:opacity-95 shadow-2xs'
        }`}
        title="Marcar Pagado"
      >
        {isPagado && <Check className="w-3 h-3 stroke-[2.5]" />}
        <span>{isPagado ? 'Pagado' : 'Pagar'}</span>
      </button>
    </div>
  );
}
