'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { TrendingUp, CalendarCheck } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { TotalesProyeccion } from '@/app/api/finanzas/anual/route';

interface ProyeccionKpisResumenProps {
  anio: number;
  totalesActual?: TotalesProyeccion;
  totalesProyectado: TotalesProyeccion;
  mesActualNombre: string;
  moneda: string;
}

export function ProyeccionKpisResumen({
  anio,
  totalesActual,
  totalesProyectado,
  mesActualNombre,
  moneda,
}: ProyeccionKpisResumenProps) {
  const mostrarActual =
    totalesActual &&
    totalesActual.cantidadMeses > 0 &&
    totalesActual.cantidadMeses < totalesProyectado.cantidadMeses;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {mostrarActual && (
        <SurfaceCard padding="sm" className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border flex items-center justify-center shrink-0">
                <CalendarCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-semibold text-foreground uppercase tracking-wider block">
                  Ejecutado a la Fecha
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Meses transcurridos hasta {mesActualNombre} {anio}
                </span>
              </div>
            </div>
            <StatusBadge tone="mint" size="sm">
              {totalesActual.tasaAhorroPromedio.toFixed(0)}% Ahorro Real
            </StatusBadge>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-border/60 text-xs">
            <div>
              <span className="text-[10px] text-muted-foreground block">Ingresos</span>
              <span className="money-value font-bold text-foreground">
                {formatMoney(totalesActual.totalIngresos, moneda)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground block">Egresos</span>
              <span className="money-value font-bold text-muted-foreground">
                {formatMoney(totalesActual.totalEgresos, moneda)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground block">Dinero Libre</span>
              <span
                className={`money-value font-bold ${
                  totalesActual.totalDisponible >= 0 ? 'text-pastel-mint-fg' : 'text-pastel-rose-fg'
                }`}
              >
                {formatMoney(totalesActual.totalDisponible, moneda)}
              </span>
            </div>
          </div>
        </SurfaceCard>
      )}

      <SurfaceCard padding="sm" className={`space-y-3 ${!mostrarActual ? 'md:col-span-2' : ''}`}>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-pastel-sky-bg text-pastel-sky-fg border border-pastel-sky-border flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider block">
                Proyección Esperada {anio}
              </span>
              <span className="text-[11px] text-muted-foreground">
                Total anual (histórico + compromisos y flujo previsto)
              </span>
            </div>
          </div>
          <StatusBadge tone="sky" size="sm">
            {totalesProyectado.tasaAhorroPromedio.toFixed(0)}% Ahorro Esperado
          </StatusBadge>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-border/60 text-xs">
          <div>
            <span className="text-[10px] text-muted-foreground block">Ingresos Anuales</span>
            <span className="money-value font-bold text-foreground">
              {formatMoney(totalesProyectado.totalIngresos, moneda)}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground block">Egresos Previstos</span>
            <span className="money-value font-bold text-muted-foreground">
              {formatMoney(totalesProyectado.totalEgresos, moneda)}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground block">Disponible Anual</span>
            <span
              className={`money-value font-bold ${
                totalesProyectado.totalDisponible >= 0 ? 'text-pastel-sky-fg' : 'text-pastel-rose-fg'
              }`}
            >
              {formatMoney(totalesProyectado.totalDisponible, moneda)}
            </span>
          </div>
        </div>
      </SurfaceCard>
    </div>
  );
}
