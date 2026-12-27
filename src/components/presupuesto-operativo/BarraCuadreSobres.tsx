'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { CheckCircle2, AlertCircle, Wand2, Plus } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';

interface BarraCuadreSobresProps {
  sumaPorcentajes: number;
  sumaMontos: number;
  capitalTotal: number;
  moneda: string;
  descuadrePorcentaje: number;
  onAutoCuadrar: () => void;
  onAgregarSobre: () => void;
}

export function BarraCuadreSobres({
  sumaPorcentajes,
  capitalTotal,
  moneda,
  descuadrePorcentaje,
  onAutoCuadrar,
  onAgregarSobre,
}: BarraCuadreSobresProps) {
  const estaCuadrado = sumaPorcentajes === 100;

  return (
    <SurfaceCard padding="sm" className="space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
              estaCuadrado
                ? 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border'
                : 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border'
            }`}
          >
            {estaCuadrado ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-foreground">
                {estaCuadrado ? 'Distribución 100% Cuadrada' : 'Ajuste de Sobres Pendiente'}
              </span>
              <StatusBadge
                tone={estaCuadrado ? 'mint' : 'amber'}
                size="xs"
                className="money-value"
              >
                {sumaPorcentajes}% / 100%
              </StatusBadge>
            </div>
            <p className="text-xs text-muted-foreground">
              {estaCuadrado
                ? `Todo el capital disponible (${formatMoney(capitalTotal, moneda)}) está asignado a sobres.`
                : descuadrePorcentaje > 0
                  ? `Falta asignar ${descuadrePorcentaje}% (${formatMoney(
                      (capitalTotal * descuadrePorcentaje) / 100,
                      moneda
                    )}) para completar el 100%.`
                  : `Sobreasignado por ${Math.abs(descuadrePorcentaje)}% (${formatMoney(
                      (capitalTotal * Math.abs(descuadrePorcentaje)) / 100,
                      moneda
                    )}).`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
          {!estaCuadrado && (
            <button
              type="button"
              onClick={onAutoCuadrar}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pastel-amber-bg text-pastel-amber-fg border border-pastel-amber-border hover:opacity-90 text-xs font-semibold cursor-pointer transition"
              title="Ajusta automáticamente los porcentajes para sumar exactamente 100%"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Auto-cuadrar 100%</span>
            </button>
          )}

          <button type="button" onClick={onAgregarSobre} className="btn-primary px-3.5 py-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo Sobre</span>
          </button>
        </div>
      </div>

      <div className="w-full bg-muted/70 h-1.5 rounded-full overflow-hidden">
        <div
          className="h-full transition-all duration-300 rounded-full"
          style={{
            width: `${Math.min(100, Math.max(0, sumaPorcentajes))}%`,
            backgroundColor: estaCuadrado
              ? 'var(--chart-income)'
              : sumaPorcentajes > 100
                ? 'var(--chart-expense)'
                : 'var(--chart-installment)',
          }}
        />
      </div>
    </SurfaceCard>
  );
}
