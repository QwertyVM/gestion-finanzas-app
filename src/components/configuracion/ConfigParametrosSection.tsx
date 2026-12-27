'use client';

import React from 'react';
import { formatPeriodoLabel } from '@/lib/utils';
import { SurfaceCard } from '@/components/common/SurfaceCard';

interface ConfigParametrosSectionProps {
  sueldoBase: string;
  setSueldoBase: (v: string) => void;
  modoSueldoVigencia: 'ACTUAL' | 'PROXIMO' | 'PERSONALIZADO';
  setModoSueldoVigencia: (m: 'ACTUAL' | 'PROXIMO' | 'PERSONALIZADO') => void;
  periodoPersonalizado: string;
  setPeriodoPersonalizado: (p: string) => void;
  tipoCambio: string;
  setTipoCambio: (tc: string) => void;
  metaAhorro: string;
  setMetaAhorro: (m: string) => void;
  diaPago: string;
  setDiaPago: (d: string) => void;
  savingConfig: boolean;
  onSubmit: (e: React.FormEvent) => void;
  periodo: string;
}

export function ConfigParametrosSection({
  sueldoBase,
  setSueldoBase,
  modoSueldoVigencia,
  setModoSueldoVigencia,
  periodoPersonalizado,
  setPeriodoPersonalizado,
  tipoCambio,
  setTipoCambio,
  metaAhorro,
  setMetaAhorro,
  diaPago,
  setDiaPago,
  savingConfig,
  onSubmit,
  periodo,
}: ConfigParametrosSectionProps) {
  const inputBase =
    'w-full px-3 py-2 rounded-xl bg-surface-subtle/60 border border-input outline-none focus:ring-2 focus:ring-ring text-foreground text-xs transition';

  return (
    <SurfaceCard padding="md" className="space-y-4">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Parámetros Base
      </h2>

      <form onSubmit={onSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="font-medium text-muted-foreground block">
              Sueldo Base Mensual (S/):
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={sueldoBase}
              onChange={(e) => setSueldoBase(e.target.value)}
              className={`${inputBase} money-value font-semibold`}
            />
            <div className="pt-1 space-y-1.5">
              <label className="text-[10px] text-muted-foreground block">
                Aplica a partir de:
              </label>
              <select
                value={modoSueldoVigencia}
                onChange={(e) => setModoSueldoVigencia(e.target.value as 'ACTUAL' | 'PROXIMO' | 'PERSONALIZADO')}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface-subtle/60 border border-input text-[11px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="ACTUAL">Mes actual ({formatPeriodoLabel(periodo)})</option>
                <option value="PROXIMO">Próximo mes</option>
                <option value="PERSONALIZADO">Personalizado...</option>
              </select>
              {modoSueldoVigencia === 'PERSONALIZADO' && (
                <input
                  type="month"
                  value={periodoPersonalizado}
                  onChange={(e) => setPeriodoPersonalizado(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-surface-subtle/60 border border-input text-[11px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-muted-foreground block">
              Tipo de Cambio USD:
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={tipoCambio}
              onChange={(e) => setTipoCambio(e.target.value)}
              className={`${inputBase} money-value font-semibold`}
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-muted-foreground block">
              Meta de Ahorro (S/):
            </label>
            <input
              type="number"
              step="50"
              required
              value={metaAhorro}
              onChange={(e) => setMetaAhorro(e.target.value)}
              className={`${inputBase} money-value font-semibold`}
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-muted-foreground block">
              Día Pago Sueldo:
            </label>
            <input
              type="number"
              min="1"
              max="31"
              required
              value={diaPago}
              onChange={(e) => setDiaPago(e.target.value)}
              className={`${inputBase} money-value font-semibold`}
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button type="submit" disabled={savingConfig} className="btn-primary px-4 py-2">
            {savingConfig ? 'Guardando...' : 'Guardar Parámetros'}
          </button>
        </div>
      </form>
    </SurfaceCard>
  );
}
