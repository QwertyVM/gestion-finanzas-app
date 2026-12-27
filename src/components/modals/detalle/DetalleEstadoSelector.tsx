'use client';

import React from 'react';
import { Clock, FastForward, CheckCircle2, ShieldCheck } from 'lucide-react';

interface DetalleEstadoSelectorProps {
  estado: 'PENDIENTE' | 'ADELANTADO' | 'PAGADO';
  fechaPagoReal?: string | null;
  updating: boolean;
  onCambiarEstado: (nuevoEstado: 'PENDIENTE' | 'ADELANTADO' | 'PAGADO') => void;
}

export function DetalleEstadoSelector({
  estado,
  fechaPagoReal,
  updating,
  onCambiarEstado,
}: DetalleEstadoSelectorProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
          Estado del Pago
        </span>
        {fechaPagoReal && (
          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-pastel-mint-fg" />
            <span>Liquidado el {new Date(fechaPagoReal).toLocaleDateString('es-PE')}</span>
          </span>
        )}
      </div>

      <div className="bg-surface-subtle p-1 rounded-xl border border-border/70 grid grid-cols-3 gap-1">
        <button
          type="button"
          disabled={updating}
          onClick={() => onCambiarEstado('PENDIENTE')}
          className={`h-8 px-2 rounded-lg text-xs transition flex items-center justify-center gap-1.5 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            estado === 'PENDIENTE'
              ? 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border font-semibold shadow-2xs'
              : 'border-transparent text-muted-foreground hover:text-foreground font-medium'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Pendiente</span>
        </button>

        <button
          type="button"
          disabled={updating}
          onClick={() => onCambiarEstado('ADELANTADO')}
          className={`h-8 px-2 rounded-lg text-xs transition flex items-center justify-center gap-1.5 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            estado === 'ADELANTADO'
              ? 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border font-semibold shadow-2xs'
              : 'border-transparent text-muted-foreground hover:text-foreground font-medium'
          }`}
        >
          <FastForward className="w-3.5 h-3.5" />
          <span>Adelantado</span>
        </button>

        <button
          type="button"
          disabled={updating}
          onClick={() => onCambiarEstado('PAGADO')}
          className={`h-8 px-2 rounded-lg text-xs transition flex items-center justify-center gap-1.5 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            estado === 'PAGADO'
              ? 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border font-semibold shadow-2xs'
              : 'border-transparent text-muted-foreground hover:text-foreground font-medium'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Pagado</span>
        </button>
      </div>
    </div>
  );
}
