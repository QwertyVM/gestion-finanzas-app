'use client';

import React from 'react';
import { Check } from 'lucide-react';

interface DetalleMontoEditFormProps {
  monedaSimbolo: string;
  montoEditInput: string;
  savingMonto: boolean;
  modoEdicion: 'SOLES' | 'DOLARES';
  montoUsdEdit: string;
  tcEdit: string;
  onCancelEditMonto: () => void;
  onChangeMontoInput: (val: string) => void;
  onChangeModoEdicion: (modo: 'SOLES' | 'DOLARES') => void;
  onChangeMontoUsd: (val: string) => void;
  onChangeTc: (val: string) => void;
  onGuardarMonto: () => void;
}

export function DetalleMontoEditForm({
  monedaSimbolo,
  montoEditInput,
  savingMonto,
  modoEdicion,
  montoUsdEdit,
  tcEdit,
  onCancelEditMonto,
  onChangeMontoInput,
  onChangeModoEdicion,
  onChangeMontoUsd,
  onChangeTc,
  onGuardarMonto,
}: DetalleMontoEditFormProps) {
  return (
    <div className="space-y-3">
      <div className="inline-flex items-center p-0.5 bg-card rounded-lg border border-border/80 text-xs gap-0.5">
        <button
          type="button"
          onClick={() => onChangeModoEdicion('SOLES')}
          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            modoEdicion === 'SOLES'
              ? 'bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border'
              : 'text-muted-foreground hover:text-foreground border border-transparent'
          }`}
        >
          En Soles ({monedaSimbolo})
        </button>
        <button
          type="button"
          onClick={() => onChangeModoEdicion('DOLARES')}
          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            modoEdicion === 'DOLARES'
              ? 'bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border'
              : 'text-muted-foreground hover:text-foreground border border-transparent'
          }`}
        >
          En Dólares ($ USD)
        </button>
      </div>

      {modoEdicion === 'SOLES' ? (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-foreground money-value">{monedaSimbolo}</span>
          <input
            type="number"
            step="0.01"
            autoFocus
            value={montoEditInput}
            onChange={(e) => onChangeMontoInput(e.target.value)}
            className="w-32 px-2.5 py-1.5 rounded-lg bg-card border border-input money-value font-bold text-foreground text-base outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="button"
            disabled={savingMonto}
            onClick={onGuardarMonto}
            className="btn-primary h-8 px-3"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{savingMonto ? '...' : 'Guardar'}</span>
          </button>
          <button type="button" onClick={onCancelEditMonto} className="btn-secondary h-8 px-2.5">
            Cancelar
          </button>
        </div>
      ) : (
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-2 gap-2 max-w-xs">
            <div>
              <label className="text-[10px] text-muted-foreground block mb-0.5">Monto en $ USD</label>
              <input
                type="number"
                step="0.01"
                value={montoUsdEdit}
                onChange={(e) => onChangeMontoUsd(e.target.value)}
                placeholder="0.00"
                className="w-full px-2.5 py-1 rounded-lg bg-card border border-input money-value text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground block mb-0.5">Tipo de Cambio (S/)</label>
              <input
                type="number"
                step="0.01"
                value={tcEdit}
                onChange={(e) => onChangeTc(e.target.value)}
                placeholder="4.00"
                className="w-full px-2.5 py-1 rounded-lg bg-card border border-input money-value text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-muted-foreground">
              Total:{' '}
              <strong className="text-foreground money-value">
                S/ {((parseFloat(montoUsdEdit) || 0) * (parseFloat(tcEdit) || 4.0)).toFixed(2)}
              </strong>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={savingMonto}
                onClick={onGuardarMonto}
                className="btn-primary h-7 px-3"
              >
                <Check className="w-3 h-3" />
                <span>Aplicar</span>
              </button>
              <button type="button" onClick={onCancelEditMonto} className="btn-secondary h-7 px-2.5">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
