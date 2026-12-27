'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { formatMoney } from '@/lib/utils';
import { AlertTriangle, Trash2, X, Loader2 } from 'lucide-react';

interface ModalConfirmarEliminarCompraProps {
  compra: any | null;
  moneda: string;
  isDeleting: boolean;
  onClose: () => void;
  onConfirmar: () => void;
}

export function ModalConfirmarEliminarCompra({
  compra,
  moneda,
  isDeleting,
  onClose,
  onConfirmar,
}: ModalConfirmarEliminarCompraProps) {
  if (!compra || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/25 dark:bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl p-5 sm:p-6 space-y-4 animate-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-pastel-rose-bg text-pastel-rose-fg border border-pastel-rose-border">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-foreground">
                Eliminar Compra Completa
              </h3>
              <p className="text-xs text-muted-foreground truncate max-w-[240px]">
                {compra.conceptoBase}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-pastel-rose-bg/75 border border-pastel-rose-border text-xs space-y-1.5 text-pastel-rose-fg">
          <p className="font-semibold">Esta acción eliminará toda la serie diferida:</p>
          <ul className="list-disc list-inside space-y-0.5 text-[11px] opacity-90">
            <li><strong>{compra.totalRegistrosEnDB} cuotas</strong> registradas en todos los periodos.</li>
            <li>Cuota mensual: <strong className="money-value">{formatMoney(compra.montoCuota, moneda)}</strong>.</li>
            <li>Total financiado: <strong className="money-value">{formatMoney(compra.montoTotal, moneda)}</strong> ({compra.tarjetaNombre}).</li>
          </ul>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Los registros de pagos pasados y futuros asociados a esta compra serán removidos permanentemente.
        </p>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/70">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="btn-secondary px-3.5 py-2"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-destructive hover:opacity-95 text-destructive-foreground transition flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Eliminando...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirmar y Eliminar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
