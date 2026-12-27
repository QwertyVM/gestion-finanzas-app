'use client';

import React from 'react';
import { Loader2, Save, DollarSign, Calendar, Target, RefreshCw } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { PerfilVigenciaField } from './PerfilVigenciaField';
import { PerfilColorSelector } from './PerfilColorSelector';

interface PerfilParametrosFormProps {
  nombre: string;
  sueldoBase: string;
  diaPago: string;
  metaAhorro: string;
  tipoCambio: string;
  moneda: string;
  color: string;
  guardando: boolean;
  modoVigencia?: 'ACTUAL' | 'PROXIMO' | 'PERSONALIZADO';
  periodoPersonalizado?: string;
  periodoActual?: string;
  onNombreChange: (val: string) => void;
  onSueldoBaseChange: (val: string) => void;
  onDiaPagoChange: (val: string) => void;
  onMetaAhorroChange: (val: string) => void;
  onTipoCambioChange: (val: string) => void;
  onMonedaChange: (val: string) => void;
  onColorChange: (val: string) => void;
  onModoVigenciaChange?: (val: 'ACTUAL' | 'PROXIMO' | 'PERSONALIZADO') => void;
  onPeriodoPersonalizadoChange?: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function PerfilParametrosForm({
  nombre,
  sueldoBase,
  diaPago,
  metaAhorro,
  tipoCambio,
  moneda,
  color,
  guardando,
  modoVigencia = 'ACTUAL',
  periodoPersonalizado = '',
  periodoActual = '',
  onNombreChange,
  onSueldoBaseChange,
  onDiaPagoChange,
  onMetaAhorroChange,
  onTipoCambioChange,
  onMonedaChange,
  onColorChange,
  onModoVigenciaChange,
  onPeriodoPersonalizadoChange,
  onSubmit,
}: PerfilParametrosFormProps) {
  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-input bg-surface-subtle/60 text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring transition';
  const moneyInputClass = `${inputClass} money-value font-semibold`;

  return (
    <SurfaceCard padding="lg">
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="border-b border-border/70 pb-3">
          <h2 className="text-base font-semibold text-foreground">Parámetros Financieros Personales</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Ajusta tu sueldo base, proyecciones de ahorro y reglas de cálculo mensual.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-foreground block mb-1.5">Nombre para Mostrar</label>
            <input type="text" required value={nombre} onChange={(e) => onNombreChange(e.target.value)} className={inputClass} />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground block mb-1.5">Moneda Principal</label>
            <select value={moneda} onChange={(e) => onMonedaChange(e.target.value)} className={inputClass}>
              <option value="S/">S/ (Soles Peruanos)</option>
              <option value="$">$ (Dólares USD)</option>
            </select>
          </div>

          <div className="space-y-2">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-pastel-mint-fg" />
                <span>Sueldo Base Mensual ({moneda})</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                inputMode="decimal"
                required
                value={sueldoBase}
                onChange={(e) => onSueldoBaseChange(e.target.value)}
                className={moneyInputClass}
              />
            </div>

            {onModoVigenciaChange && (
              <PerfilVigenciaField
                modoVigencia={modoVigencia}
                periodoPersonalizado={periodoPersonalizado}
                periodoActual={periodoActual}
                onModoVigenciaChange={onModoVigenciaChange}
                onPeriodoPersonalizadoChange={onPeriodoPersonalizadoChange}
              />
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-pastel-indigo-fg" />
              <span>Meta de Ahorro Mensual ({moneda})</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              required
              value={metaAhorro}
              onChange={(e) => onMetaAhorroChange(e.target.value)}
              className={moneyInputClass}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-pastel-sky-fg" />
              <span>Día de Pago del Sueldo</span>
            </label>
            <input
              type="number"
              min="1"
              max="31"
              inputMode="numeric"
              required
              value={diaPago}
              onChange={(e) => onDiaPagoChange(e.target.value)}
              className={moneyInputClass}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-pastel-amber-fg" />
              <span>Tipo de Cambio USD de Referencia</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="1"
              inputMode="decimal"
              required
              value={tipoCambio}
              onChange={(e) => onTipoCambioChange(e.target.value)}
              className={moneyInputClass}
            />
          </div>

          <PerfilColorSelector color={color} onColorChange={onColorChange} />
        </div>

        <div className="pt-2 flex justify-end border-t border-border/60">
          <button type="submit" disabled={guardando} className="btn-primary px-5 py-2.5">
            {guardando ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Guardando...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Guardar Cambios</span>
              </>
            )}
          </button>
        </div>
      </form>
    </SurfaceCard>
  );
}
