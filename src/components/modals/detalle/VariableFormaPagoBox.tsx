'use client';

import React from 'react';
import { CreditCard, Landmark, Banknote, Sparkles, Pencil } from 'lucide-react';
import { DetalleMetodoPagoEditor } from './DetalleMetodoPagoEditor';

interface VariableFormaPagoBoxProps {
  metodoPago: string;
  tarjetaNombre?: string | null;
  tarjetaBanco?: string | null;
  tarjetaDiaCorte: number;
  fechaFormatted: string | null;
  diaConsumo: number | null;
  esAntesDeCorte: boolean;
  tarjetas: Array<{ id: string; nombre: string; banco: string }>;
  editandoMetodo: boolean;
  metodoSel: string;
  tarjetaSel: string;
  savingMetodo: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onChangeMetodoSel: (val: string) => void;
  onChangeTarjetaSel: (val: string) => void;
  onSaveMetodo: () => void;
  permitirEditar: boolean;
}

export function VariableFormaPagoBox({
  metodoPago,
  tarjetaNombre,
  tarjetaBanco,
  tarjetaDiaCorte,
  fechaFormatted,
  diaConsumo,
  esAntesDeCorte,
  tarjetas,
  editandoMetodo,
  metodoSel,
  tarjetaSel,
  savingMetodo,
  onStartEdit,
  onCancelEdit,
  onChangeMetodoSel,
  onChangeTarjetaSel,
  onSaveMetodo,
  permitirEditar,
}: VariableFormaPagoBoxProps) {
  return (
    <div className="p-3 rounded-xl bg-card border border-border/70 space-y-2">
      {!editandoMetodo ? (
        <>
          {metodoPago === 'TARJETA_CREDITO' ? (
            <>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-pastel-indigo-fg" />
                  <span>{tarjetaNombre || 'Tarjeta de Crédito'} {tarjetaBanco ? `(${tarjetaBanco})` : ''}</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    Corte: Día {tarjetaDiaCorte} · Pago: Fin de mes
                  </span>
                  {permitirEditar && (
                    <button
                      type="button"
                      onClick={onStartEdit}
                      className="text-[11px] font-semibold text-pastel-indigo-fg hover:underline flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Cambiar</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-surface-subtle border border-border/70 text-[11px] text-muted-foreground leading-relaxed">
                <div className="flex items-center gap-1.5 font-medium text-foreground mb-1">
                  <Sparkles className="w-3 h-3 text-pastel-sky-fg" />
                  <span>Facturación de tarjeta</span>
                </div>
                {esAntesDeCorte ? (
                  <p>
                    Consumo registrado el <strong className="text-foreground">{fechaFormatted || `día ${diaConsumo}`}</strong> (hasta el corte). Se liquida a{' '}
                    <span className="text-pastel-mint-fg font-semibold">finales de este mismo mes</span>.
                  </p>
                ) : (
                  <p>
                    Consumo registrado después del corte. Se difiere a{' '}
                    <span className="text-pastel-sky-fg font-semibold">finales del próximo mes</span>.
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground font-medium">Forma de Pago</span>
                {permitirEditar && (
                  <button
                    type="button"
                    onClick={onStartEdit}
                    className="text-[11px] font-semibold text-pastel-indigo-fg hover:underline flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Cambiar</span>
                  </button>
                )}
              </div>
              <div className="font-medium text-foreground flex items-center gap-1.5">
                {metodoPago === 'TRANSFERENCIA' ? (
                  <>
                    <Landmark className="w-3.5 h-3.5 text-pastel-sky-fg" />
                    <span>Transferencia Bancaria</span>
                  </>
                ) : (
                  <>
                    <Banknote className="w-3.5 h-3.5 text-pastel-mint-fg" />
                    <span>Efectivo / Débito</span>
                  </>
                )}
              </div>
            </>
          )}
        </>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground font-medium">Forma de Pago</span>
          </div>
          <DetalleMetodoPagoEditor
            metodoSel={metodoSel}
            tarjetaSel={tarjetaSel}
            savingMetodo={savingMetodo}
            tarjetas={tarjetas}
            mostrarAplicarFuturos={false}
            onChangeMetodoSel={onChangeMetodoSel}
            onChangeTarjetaSel={onChangeTarjetaSel}
            onSave={onSaveMetodo}
            onCancel={onCancelEdit}
          />
        </div>
      )}
    </div>
  );
}
