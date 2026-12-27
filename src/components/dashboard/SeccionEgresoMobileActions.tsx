'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';

interface SeccionEgresoMobileActionsProps {
  item: any;
  isPagado: boolean;
  isAdelantado: boolean;
  onToggleEstadoItem: (item: any, nuevoEstado: string) => void;
}

export function SeccionEgresoMobileActions({
  item,
  isPagado,
  isAdelantado,
  onToggleEstadoItem,
}: SeccionEgresoMobileActionsProps) {
  return (
    <div
      className="flex items-center justify-between gap-2 pt-2 border-t border-border/50"
      onClick={(e) => e.stopPropagation()}
    >
      <StatusBadge
        tone={isAdelantado ? 'lavender' : isPagado ? 'mint' : 'amber'}
        size="sm"
        dot
      >
        {isAdelantado ? 'Adelantado' : isPagado ? 'Pagado' : 'Pendiente'}
      </StatusBadge>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onToggleEstadoItem(item, isAdelantado ? 'PENDIENTE' : 'ADELANTADO')}
          className={`min-h-[36px] px-3 rounded-xl text-xs font-medium transition cursor-pointer border active:scale-95 ${
            isAdelantado
              ? 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border font-semibold'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/70 border-transparent'
          }`}
        >
          {isAdelantado ? 'Adelantado' : 'Adelantar'}
        </button>

        <button
          type="button"
          onClick={() => onToggleEstadoItem(item, isPagado ? 'PENDIENTE' : 'PAGADO')}
          className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold transition inline-flex items-center gap-1 cursor-pointer active:scale-95 ${
            isPagado
              ? 'bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border hover:opacity-90'
              : 'bg-primary text-primary-foreground hover:opacity-95 shadow-2xs'
          }`}
        >
          {isPagado && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
          <span>{isPagado ? 'Pagado' : 'Pagar'}</span>
        </button>
      </div>
    </div>
  );
}
