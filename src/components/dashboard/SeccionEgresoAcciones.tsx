'use client';

import React from 'react';
import { Check } from 'lucide-react';

interface SeccionEgresoAccionesProps {
  item: any;
  isPagado: boolean;
  isAdelantado: boolean;
  onToggleEstadoItem: (item: any, nuevoEstado: string) => void;
}

export function SeccionEgresoAcciones({
  item,
  isPagado,
  isAdelantado,
  onToggleEstadoItem,
}: SeccionEgresoAccionesProps) {
  return (
    <td className="py-2.5 pr-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => onToggleEstadoItem(item, isAdelantado ? 'PENDIENTE' : 'ADELANTADO')}
          className={`h-7 px-2 rounded-lg text-[10px] font-medium transition cursor-pointer border active:scale-95 ${
            isAdelantado
              ? 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border font-semibold'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/70 border-border/60'
          }`}
          title="Alternar Adelantado"
        >
          {isAdelantado ? 'Adelantado' : 'Adelantar'}
        </button>

        <button
          type="button"
          onClick={() => onToggleEstadoItem(item, isPagado ? 'PENDIENTE' : 'PAGADO')}
          className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold transition inline-flex items-center gap-1 cursor-pointer active:scale-95 shrink-0 ${
            isPagado
              ? 'bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border hover:opacity-90'
              : 'bg-primary text-primary-foreground hover:opacity-95 shadow-2xs'
          }`}
          title={isPagado ? 'Marcar como pendiente' : 'Marcar como pagado'}
        >
          {isPagado && <Check className="w-3 h-3 stroke-[2.5]" />}
          <span>{isPagado ? 'Pagado' : 'Pagar'}</span>
        </button>
      </div>
    </td>
  );
}
