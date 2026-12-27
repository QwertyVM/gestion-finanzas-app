'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { SurfaceCard } from '@/components/common/SurfaceCard';

interface SimuladorConfigPanelProps {
  prestamos: any[];
  prestamoSeleccionadoId: string;
  prestamo: any;
  resultado: any;
  moneda: string;
  montoPrepago: string;
  tasaTEA: string;
  onSelectPrestamo: (id: string) => void;
  onMontoPrepagoChange: (val: string) => void;
  onTasaTEAChange: (val: string) => void;
}

export function SimuladorConfigPanel({
  prestamos,
  prestamoSeleccionadoId,
  prestamo,
  resultado,
  moneda,
  montoPrepago,
  tasaTEA,
  onSelectPrestamo,
  onMontoPrepagoChange,
  onTasaTEAChange,
}: SimuladorConfigPanelProps) {
  return (
    <SurfaceCard padding="md" className="lg:col-span-1 space-y-4">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Datos del Préstamo
      </h2>

      <div className="space-y-3 text-xs">
        <div className="space-y-1.5">
          <label className="text-muted-foreground font-medium block">Préstamo:</label>
          <select
            value={prestamoSeleccionadoId}
            onChange={(e) => onSelectPrestamo(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-input text-foreground text-xs outline-none focus:ring-2 focus:ring-ring"
          >
            {prestamos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.banco} - {p.concepto}
              </option>
            ))}
          </select>
        </div>

        <div className="p-3 rounded-xl bg-surface-subtle border border-border/70 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Cuota mensual:</span>
            <span className="money-value font-semibold text-foreground">
              {formatMoney(prestamo.montoCuota, moneda)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Progreso:</span>
            <span className="font-medium text-foreground">
              Cuota {prestamo.cuotaActual}/{prestamo.cuotasTotales}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Cuotas restantes:</span>
            <span className="text-foreground">{resultado?.cuotasRestantes} cuotas</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Saldo capital aprox.:</span>
            <span className="money-value font-semibold text-foreground">
              {formatMoney(resultado?.saldoActualAproximado, moneda)}
            </span>
          </div>
        </div>

        {/* Monto a Prepagar */}
        <div className="space-y-1.5 pt-2 border-t border-border/60">
          <label className="font-medium text-muted-foreground block">
            Monto a Prepagar ({moneda}):
          </label>
          <input
            type="number"
            step="100"
            value={montoPrepago}
            onChange={(e) => onMontoPrepagoChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-input outline-none focus:ring-2 focus:ring-ring text-foreground money-value font-semibold text-sm"
          />

          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {['1000', '2000', '3500'].map((val) => {
              const active = montoPrepago === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => onMontoPrepagoChange(val)}
                  className={`py-1.5 px-1 text-[11px] font-semibold rounded-lg border transition text-center cursor-pointer money-value ${
                    active
                      ? 'bg-pastel-indigo-bg text-pastel-indigo-fg border-pastel-indigo-border'
                      : 'bg-surface-subtle hover:bg-muted text-muted-foreground hover:text-foreground border-border/60'
                  }`}
                >
                  {moneda} {val}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tasa TEA */}
        <div className="space-y-1.5">
          <label className="text-muted-foreground font-medium block">
            Tasa Anual Estimada (TEA %):
          </label>
          <input
            type="number"
            step="0.1"
            value={tasaTEA}
            onChange={(e) => onTasaTEAChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-surface-subtle border border-input outline-none focus:ring-2 focus:ring-ring text-foreground text-xs money-value"
          />
        </div>
      </div>
    </SurfaceCard>
  );
}
