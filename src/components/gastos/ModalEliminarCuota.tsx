'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { formatMoney, formatPeriodoLabel } from '@/lib/utils';
import { AlertTriangle, Trash2 } from 'lucide-react';

interface ModalEliminarCuotaProps {
  gasto: any | null;
  periodo: string;
  moneda: string;
  eliminando: boolean;
  onClose: () => void;
  onEliminarSoloMes: () => void;
  onEliminarTodaLaSerie: () => void;
}

export function ModalEliminarCuota({
  gasto,
  periodo,
  moneda,
  eliminando,
  onClose,
  onEliminarSoloMes,
  onEliminarTodaLaSerie,
}: ModalEliminarCuotaProps) {
  if (!gasto || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/25 dark:bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-200">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-pastel-rose-bg text-pastel-rose-fg border border-pastel-rose-border">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-foreground">
              Eliminar Gasto en Cuotas
            </h3>
            <p className="text-xs text-muted-foreground">
              {gasto.concepto}
            </p>
          </div>
        </div>

        <p className="text-xs text-foreground/90 leading-relaxed bg-surface-subtle p-3 rounded-xl border border-border/70">
          Este gasto forma parte de una compra en <strong>{gasto.totalCuotas} cuotas</strong> (<span className="money-value">{formatMoney(gasto.monto, moneda)}</span>/mes). ¿Qué deseas eliminar?
        </p>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={eliminando}
            onClick={onEliminarSoloMes}
            className="w-full py-2.5 px-4 rounded-xl border border-border hover:bg-muted/60 text-foreground text-xs font-semibold flex items-center justify-between transition disabled:opacity-50 cursor-pointer"
          >
            <span>Eliminar SOLO la cuota de este mes ({formatPeriodoLabel(periodo)})</span>
            <span className="text-[10px] text-muted-foreground font-normal">Conserva los demás meses</span>
          </button>

          <button
            type="button"
            disabled={eliminando}
            onClick={onEliminarTodaLaSerie}
            className="w-full py-2.5 px-4 rounded-xl bg-destructive hover:opacity-95 text-destructive-foreground text-xs font-bold flex items-center justify-between shadow-xs transition disabled:opacity-50 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              <span>Eliminar TODA la compra completa</span>
            </div>
            <span className="text-[10px] opacity-85 font-medium">Todas las cuotas de todos los meses</span>
          </button>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            disabled={eliminando}
            onClick={onClose}
            className="btn-secondary px-4 py-2"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
