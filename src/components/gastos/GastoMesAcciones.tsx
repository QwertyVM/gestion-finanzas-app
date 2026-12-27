'use client';

import React, { useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';

interface GastoMesAccionesProps {
  gasto: any;
  isPagado: boolean;
  isAdelantado: boolean;
  onCambiarEstadoItem: (id: string, nuevoEstado: string) => void;
  onClickTrash: (gasto: any) => void;
}

export function GastoMesAcciones({
  gasto,
  isPagado,
  isAdelantado,
  onCambiarEstadoItem,
  onClickTrash,
}: GastoMesAccionesProps) {
  const [confirmando, setConfirmando] = useState(false);
  const esCuota = (gasto.totalCuotas || 1) > 1;

  return (
    <td className="py-2.5 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-end gap-1.5">
        {confirmando ? (
          <div className="inline-flex items-center gap-1.5 bg-pastel-rose-bg border border-pastel-rose-border rounded-xl px-2 py-1 text-[11px] animate-in fade-in zoom-in-95 duration-150">
            <span className="font-semibold text-pastel-rose-fg">¿Borrar?</span>
            <button
              type="button"
              onClick={() => {
                setConfirmando(false);
                onClickTrash(gasto);
              }}
              className="px-1.5 py-0.5 rounded-lg bg-destructive text-destructive-foreground font-bold hover:opacity-90 transition cursor-pointer"
            >
              Sí
            </button>
            <button
              type="button"
              onClick={() => setConfirmando(false)}
              className="p-0.5 text-muted-foreground hover:text-foreground rounded transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() =>
                onCambiarEstadoItem(gasto.id, isAdelantado ? 'PENDIENTE' : 'ADELANTADO')
              }
              className={`h-6.5 px-2 rounded-lg text-[11px] transition font-medium cursor-pointer ${
                isAdelantado
                  ? 'bg-pastel-lavender-bg text-pastel-lavender-fg font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
              }`}
              title="Alternar Adelantado"
            >
              {isAdelantado ? 'Adelantado' : 'Adelantar'}
            </button>

            <button
              type="button"
              onClick={() =>
                onCambiarEstadoItem(gasto.id, isPagado ? 'PENDIENTE' : 'PAGADO')
              }
              className={`h-6.5 px-2.5 rounded-lg text-[11px] font-semibold transition inline-flex items-center gap-1 cursor-pointer ${
                isPagado
                  ? 'bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border hover:opacity-90'
                  : 'bg-primary text-primary-foreground hover:opacity-95 shadow-2xs'
              }`}
              title="Alternar Pagado"
            >
              {isPagado && <Check className="w-3 h-3 stroke-[2.5]" />}
              <span>{isPagado ? 'Pagado' : 'Pagar'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (esCuota) {
                  onClickTrash(gasto);
                } else {
                  setConfirmando(true);
                }
              }}
              className="p-1 rounded-lg opacity-60 group-hover:opacity-100 hover:bg-pastel-rose-bg text-muted-foreground hover:text-pastel-rose-fg transition ml-1 cursor-pointer"
              title="Eliminar gasto"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
    </td>
  );
}
