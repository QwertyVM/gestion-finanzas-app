'use client';

import React from 'react';

interface RecordAmountSectionProps {
  moneda: 'PEN' | 'USD';
  setMoneda: (m: 'PEN' | 'USD') => void;
  montoInput: string;
  setMontoInput: (val: string) => void;
  tipoCambioInput: string;
  setTipoCambioInput: (val: string) => void;
  montoSoles: number;
  amountInputRef: React.RefObject<HTMLInputElement | null>;
  handleAddAmount?: (amt: number) => void;
  handleClearAmount?: () => void;
}

export function RecordAmountSection({
  moneda,
  setMoneda,
  montoInput,
  setMontoInput,
  tipoCambioInput,
  setTipoCambioInput,
  montoSoles,
  amountInputRef,
}: RecordAmountSectionProps) {
  return (
    <div className="py-4 px-4 sm:px-6 rounded-2xl bg-surface-subtle border border-border/70 text-center space-y-2.5">
      {/* Toggle de Moneda Minimalista */}
      <div className="flex items-center justify-center">
        <div className="inline-flex p-0.5 rounded-lg bg-card border border-border/80 shadow-2xs gap-0.5">
          <button
            type="button"
            onClick={() => setMoneda('PEN')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              moneda === 'PEN'
                ? 'bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border'
                : 'text-muted-foreground hover:text-foreground border border-transparent'
            }`}
          >
            S/ Soles
          </button>
          <button
            type="button"
            onClick={() => setMoneda('USD')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              moneda === 'USD'
                ? 'bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border'
                : 'text-muted-foreground hover:text-foreground border border-transparent'
            }`}
          >
            $ USD
          </button>
        </div>
      </div>

      {/* Input de Monto Hero Limpio */}
      <div className="flex items-center justify-center gap-1.5">
        <span className="text-3xl sm:text-4xl font-medium text-muted-foreground/75 select-none money-value">
          {moneda === 'PEN' ? 'S/' : '$'}
        </span>
        <input
          ref={amountInputRef}
          type="number"
          step="0.01"
          inputMode="decimal"
          required
          placeholder="0.00"
          value={montoInput}
          onChange={(e) => setMontoInput(e.target.value)}
          className="w-48 sm:w-64 text-4xl sm:text-5xl font-extrabold text-center bg-transparent outline-none text-foreground placeholder:text-muted-foreground/25 money-value"
        />
      </div>

      {/* Tipo de cambio compacto sólo si es USD */}
      {moneda === 'USD' && (
        <div className="pt-2 border-t border-border/50 flex items-center justify-center gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span>TC:</span>
            <input
              type="number"
              step="0.01"
              value={tipoCambioInput}
              onChange={(e) => setTipoCambioInput(e.target.value)}
              className="w-16 px-1.5 py-0.5 text-center rounded-md bg-card border border-input text-foreground font-semibold money-value focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <span className="text-border">·</span>
          <div className="money-value">
            <span>Equivale a: </span>
            <strong className="text-foreground">S/ {montoSoles.toFixed(2)}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
