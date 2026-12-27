'use client';

import React, { useState, useEffect } from 'react';
import { Pencil, Lock, Unlock, Sparkles } from 'lucide-react';
import { formatMoney } from '@/lib/utils';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { getPresupuestoIcon } from './iconHelper';
import type { SobreGastoOperativo } from '@/lib/finanzas-service';

interface SobreGastoCardProps {
  sobre: SobreGastoOperativo;
  moneda: string;
  capitalTotal: number;
  onActualizarPorcentaje: (sobreId: string, nuevoPct: number) => void;
  onActualizarMonto: (sobreId: string, nuevoMonto: number) => void;
  onEditar: (sobre: SobreGastoOperativo) => void;
  onToggleBloqueo?: (sobreId: string) => void;
}

export function SobreGastoCard({
  sobre,
  moneda,
  capitalTotal,
  onActualizarPorcentaje,
  onActualizarMonto,
  onEditar,
  onToggleBloqueo,
}: SobreGastoCardProps) {
  const IconComponent = getPresupuestoIcon(sobre.icono);
  const esBolsilloOcio = sobre.id === 'BOLSILLO_OCIO' || /bolsillo|ocio/i.test(sobre.nombre);

  const [montoInput, setMontoInput] = useState<string>(
    Number.isInteger(sobre.monto) ? sobre.monto.toString() : sobre.monto.toFixed(2)
  );

  useEffect(() => {
    setMontoInput(
      Number.isInteger(sobre.monto) ? sobre.monto.toString() : sobre.monto.toFixed(2)
    );
  }, [sobre.monto]);

  const handleBlurMonto = () => {
    const val = parseFloat(montoInput);
    if (!isNaN(val) && val >= 0) {
      onActualizarMonto(sobre.id, Number(val.toFixed(2)));
    } else {
      setMontoInput(Number.isInteger(sobre.monto) ? sobre.monto.toString() : sobre.monto.toFixed(2));
    }
  };

  return (
    <SurfaceCard
      variant="interactive"
      padding="sm"
      className={`space-y-2.5 flex flex-col justify-between ${
        esBolsilloOcio ? 'border-pastel-lavender-border ring-1 ring-pastel-lavender-border/60' : ''
      }`}
    >
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border border-border/40"
              style={{ backgroundColor: `${sobre.color}22`, color: sobre.color }}
            >
              <IconComponent className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h4 className="text-sm font-bold text-foreground truncate">{sobre.nombre}</h4>
                {esBolsilloOcio && (
                  <StatusBadge tone="lavender" size="xs">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>Runway</span>
                  </StatusBadge>
                )}
              </div>
              <p className="text-xs text-muted-foreground line-clamp-1">{sobre.descripcion}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onToggleBloqueo && (
              <button
                type="button"
                onClick={() => onToggleBloqueo(sobre.id)}
                title={sobre.bloqueado ? 'Fijado con candado' : 'Fijar monto'}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  sobre.bloqueado
                    ? 'bg-pastel-amber-bg text-pastel-amber-fg border border-pastel-amber-border'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {sobre.bloqueado ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => onEditar(sobre)}
              title="Editar sobre"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1.5 text-xs money-value">
            <span className="text-muted-foreground">Part.:</span>
            <span className="font-bold text-foreground px-1.5 py-0.5 rounded-md bg-surface-subtle border border-border/60 text-xs">
              {Number.isInteger(sobre.porcentaje) ? sobre.porcentaje : sobre.porcentaje.toFixed(1)}%
            </span>
            {sobre.bloqueado && (
              <StatusBadge tone="amber" size="xs">
                Fijado
              </StatusBadge>
            )}
          </div>

          <div
            className={`flex items-center gap-1 border rounded-xl px-2.5 py-1 ${
              sobre.bloqueado
                ? 'bg-surface-subtle border-border/50 opacity-75'
                : 'bg-surface-subtle border-input focus-within:ring-2 focus-within:ring-ring/40'
            }`}
          >
            <span className="text-xs font-bold money-value text-muted-foreground">{moneda}</span>
            <input
              type="number"
              step="any"
              min="0"
              max={capitalTotal * 2}
              value={montoInput}
              disabled={sobre.bloqueado}
              onChange={(e) => setMontoInput(e.target.value)}
              onBlur={handleBlurMonto}
              onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
              className={`w-24 text-right money-value text-sm sm:text-base font-bold bg-transparent text-foreground focus:outline-hidden ${
                sobre.bloqueado ? 'cursor-not-allowed text-muted-foreground' : ''
              }`}
            />
          </div>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          step="0.5"
          value={sobre.porcentaje}
          disabled={sobre.bloqueado}
          onChange={(e) => onActualizarPorcentaje(sobre.id, Number(e.target.value))}
          className={`w-full h-1.5 rounded-lg transition ${
            sobre.bloqueado
              ? 'accent-pastel-amber-fg bg-muted/50 opacity-50 cursor-not-allowed'
              : 'accent-primary bg-muted cursor-pointer'
          }`}
        />
      </div>

      <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs money-value text-muted-foreground">
        <span>
          Sem:{' '}
          <strong className="text-foreground text-xs sm:text-sm font-bold">
            {formatMoney(sobre.montoSemanal, moneda)}
          </strong>
        </span>
        <span>
          Día:{' '}
          <strong className="text-foreground text-xs sm:text-sm font-bold">
            {formatMoney(sobre.montoDiario, moneda)}
          </strong>
        </span>
      </div>
    </SurfaceCard>
  );
}
