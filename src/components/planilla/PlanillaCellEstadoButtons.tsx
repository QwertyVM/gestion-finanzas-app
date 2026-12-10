'use client';

import React from 'react';
import { ArrowLeftRight, Check, Clock, Zap } from 'lucide-react';
import type { PlanillaCelda, PlanillaIngresoPeriodo } from '@/lib/finanzas/planilla-types';

interface PlanillaCellEstadoButtonsProps {
  celda: PlanillaCelda;
  ingresosPeriodo: PlanillaIngresoPeriodo[];
  mutating: boolean;
  onCambiarEstado: (celda: PlanillaCelda, estado: 'PENDIENTE' | 'PAGADO' | 'ADELANTADO') => Promise<void>;
  onReasignarIngreso: (celda: PlanillaCelda, ingresoId: string | null) => Promise<void>;
}

const ESTADOS = [
  { id: 'PENDIENTE', label: 'Pendiente', icon: Clock, cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40' },
  { id: 'PAGADO', label: 'Pagado', icon: Check, cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40' },
  { id: 'ADELANTADO', label: 'Adelanto', icon: Zap, cls: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/40' },
] as const;

export function PlanillaCellEstadoButtons({
  celda,
  ingresosPeriodo,
  mutating,
  onCambiarEstado,
  onReasignarIngreso,
}: PlanillaCellEstadoButtonsProps) {
  return (
    <>
      <div className="space-y-1">
        <span className="text-[11px] font-medium text-muted-foreground">Estado de pago</span>
        <div className="grid grid-cols-3 gap-1">
          {ESTADOS.map((st) => {
            const Icon = st.icon;
            const activeSt = celda.estado === st.id;
            return (
              <button
                key={st.id}
                type="button"
                disabled={mutating}
                onClick={() => onCambiarEstado(celda, st.id)}
                className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                  activeSt ? st.cls : 'border-border/60 text-muted-foreground hover:bg-muted/60'
                }`}
              >
                <Icon className="w-3 h-3" />
                {st.label}
              </button>
            );
          })}
        </div>
      </div>

      {ingresosPeriodo.length > 1 && (
        <div className="space-y-1">
          <span className="text-[11px] font-medium text-muted-foreground inline-flex items-center gap-1">
            <ArrowLeftRight className="w-3 h-3" />
            Asignar a columna del mes
          </span>
          <div className="flex flex-wrap gap-1">
            {ingresosPeriodo.map((ing) => {
              const isSelected = celda.columnaId === ing.columnaId;
              return (
                <button
                  key={ing.id}
                  type="button"
                  disabled={mutating || isSelected}
                  onClick={() => onReasignarIngreso(celda, ing.id)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                    isSelected
                      ? 'bg-foreground text-background border-foreground'
                      : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  }`}
                >
                  {ing.labelColumna}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
