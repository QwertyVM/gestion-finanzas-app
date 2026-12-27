'use client';

import React from 'react';
import { Wallet, Check } from 'lucide-react';
import { formatMoney } from '@/lib/utils';

export interface IngresoOption {
  id: string;
  concepto: string;
  tipo: string;
  monto: number;
  totalGastosAsignados?: number;
  disponible?: number;
}

interface RecordIngresoAsignadoSelectorProps {
  ingresos: IngresoOption[];
  ingresoId: string;
  onSelectIngreso: (id: string) => void;
  moneda?: string;
}

export function RecordIngresoAsignadoSelector({
  ingresos,
  ingresoId,
  onSelectIngreso,
  moneda = 'S/',
}: RecordIngresoAsignadoSelectorProps) {
  if (!ingresos || ingresos.length === 0) return null;

  if (ingresos.length === 1) {
    return (
      <div className="space-y-1 p-3 rounded-xl bg-surface-subtle border border-border/70 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-foreground flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-pastel-amber-fg" />
            <span>Fuente de Pago: <strong>{ingresos[0].concepto}</strong></span>
          </span>
          <span className="text-[10px] text-muted-foreground money-value">
            {formatMoney(ingresos[0].monto, moneda)}
          </span>
        </div>
        <p className="text-[10px] text-muted-foreground/85 leading-relaxed">
          1 solo ingreso en este mes. Si agregas otra fuente (ej. Gratificación o Bono con &quot;+ Ingreso&quot;), podrás elegir cuál cubre este gasto.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-3 rounded-xl bg-pastel-amber-bg/45 border border-pastel-amber-border">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
          <Wallet className="w-3.5 h-3.5 text-pastel-amber-fg" />
          <span>¿Con qué ingreso pagarás este gasto?</span>
        </label>
        <span className="text-[10px] font-semibold text-pastel-amber-fg bg-pastel-amber-bg border border-pastel-amber-border px-2 py-0.5 rounded-full">
          {ingresos.length} ingresos en el mes
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => onSelectIngreso('')}
          className={`px-2.5 py-2 rounded-lg text-xs border text-left transition flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            !ingresoId
              ? 'bg-pastel-indigo-bg text-pastel-indigo-fg border-pastel-indigo-border font-semibold shadow-2xs'
              : 'bg-card text-muted-foreground border-border hover:text-foreground hover:bg-surface-subtle'
          }`}
        >
          <div className="truncate">
            <span className="block truncate font-medium">Por defecto (General / Sueldo)</span>
          </div>
          {!ingresoId && <Check className="w-3.5 h-3.5 shrink-0 ml-1.5" />}
        </button>

        {ingresos.map((ing) => {
          const isSelected = ingresoId === ing.id;
          const disponible = ing.disponible !== undefined ? ing.disponible : ing.monto;

          return (
            <button
              key={ing.id}
              type="button"
              onClick={() => onSelectIngreso(ing.id)}
              className={`px-2.5 py-2 rounded-lg text-xs border text-left transition flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isSelected
                  ? 'bg-pastel-amber-bg text-pastel-amber-fg border-pastel-amber-border font-semibold shadow-2xs'
                  : 'bg-card text-foreground border-border hover:bg-surface-subtle'
              }`}
            >
              <div className="min-w-0 flex-1 mr-1.5">
                <span className="block truncate font-medium">{ing.concepto}</span>
                <span className="text-[10px] block money-value opacity-85">
                  Disp: {formatMoney(disponible, moneda)}
                </span>
              </div>
              {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
