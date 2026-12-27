'use client';

import React from 'react';

interface PrestamoCurrencyAmountInputProps {
  moneda: 'PEN' | 'USD';
  setMoneda: (m: 'PEN' | 'USD') => void;
  montoCuota: string;
  setMontoCuota: (v: string) => void;
  montoTotal: string;
  setMontoTotal: (v: string) => void;
  cuotaUSD: string;
  setCuotaUSD: (v: string) => void;
  totalUSD: string;
  setTotalUSD: (v: string) => void;
  tc: string;
  setTc: (v: string) => void;
  configTc: number;
}

export function PrestamoCurrencyAmountInput({
  moneda,
  setMoneda,
  montoCuota,
  setMontoCuota,
  montoTotal,
  setMontoTotal,
  cuotaUSD,
  setCuotaUSD,
  totalUSD,
  setTotalUSD,
  tc,
  setTc,
  configTc,
}: PrestamoCurrencyAmountInputProps) {
  return (
    <>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="font-semibold text-foreground">
            Moneda del Préstamo:
          </label>
          <span className="text-[10px] text-muted-foreground">
            Se liquida en Soles
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMoneda('PEN')}
            className={`py-1.5 px-3 rounded-xl font-bold border transition cursor-pointer ${
              moneda === 'PEN'
                ? 'bg-pastel-lavender-bg text-pastel-lavender-fg border-pastel-lavender-border shadow-2xs'
                : 'bg-surface-subtle text-muted-foreground border-border/70 hover:bg-muted'
            }`}
          >
            S/ Soles (PEN)
          </button>
          <button
            type="button"
            onClick={() => setMoneda('USD')}
            className={`py-1.5 px-3 rounded-xl font-bold border transition cursor-pointer ${
              moneda === 'USD'
                ? 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border shadow-2xs'
                : 'bg-surface-subtle text-muted-foreground border-border/70 hover:bg-muted'
            }`}
          >
            $ Dólares (USD)
          </button>
        </div>
      </div>

      {moneda === 'PEN' ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">
              Monto Cuota Mensual (S/):
            </label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={montoCuota}
              onChange={(e) => setMontoCuota(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-input outline-none focus:ring-2 focus:ring-ring text-foreground font-bold money-value"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">
              Monto Total Financiado (S/):
            </label>
            <input
              type="number"
              step="0.01"
              placeholder="Opcional"
              value={montoTotal}
              onChange={(e) => setMontoTotal(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-input outline-none focus:ring-2 focus:ring-ring text-foreground money-value"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3 p-3.5 rounded-2xl bg-pastel-amber-bg/75 border border-pastel-amber-border">
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-1 space-y-1">
              <span className="text-[10px] font-bold text-pastel-amber-fg">Cuota USD ($):</span>
              <div className="flex items-center gap-1 bg-card px-2.5 py-1.5 rounded-xl border border-input">
                <span className="text-xs font-bold text-muted-foreground">$</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="900"
                  value={cuotaUSD}
                  onChange={(e) => setCuotaUSD(e.target.value)}
                  className="w-full text-xs font-bold bg-transparent outline-none text-foreground money-value"
                />
              </div>
            </div>

            <div className="col-span-1 space-y-1">
              <span className="text-[10px] font-bold text-pastel-amber-fg">Total USD ($):</span>
              <div className="flex items-center gap-1 bg-card px-2.5 py-1.5 rounded-xl border border-input">
                <span className="text-xs font-bold text-muted-foreground">$</span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Opcional"
                  value={totalUSD}
                  onChange={(e) => setTotalUSD(e.target.value)}
                  className="w-full text-xs font-bold bg-transparent outline-none text-foreground money-value"
                />
              </div>
            </div>

            <div className="col-span-1 space-y-1">
              <span className="text-[10px] font-bold text-pastel-amber-fg">Tipo Cambio (S/):</span>
              <div className="flex items-center gap-1 bg-card px-2.5 py-1.5 rounded-xl border border-input">
                <span className="text-xs font-bold text-muted-foreground">S/</span>
                <input
                  type="number"
                  step="0.01"
                  value={tc}
                  onChange={(e) => setTc(e.target.value)}
                  className="w-full text-xs font-bold bg-transparent outline-none text-foreground money-value"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-pastel-amber-border flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Cuota calculada en soles:</span>
            <div className="font-extrabold text-foreground money-value">
              ={' '}
              <span className="text-pastel-amber-fg text-sm">
                S/ {((parseFloat(cuotaUSD) || 0) * (parseFloat(tc) || configTc)).toFixed(2)}
              </span>
              <span className="text-[10px] text-muted-foreground font-normal ml-1">
                por mes
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
