'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { TotalesProyeccion } from '@/app/api/finanzas/anual/route';

interface ProyeccionTotalesFooterProps {
  anio: number;
  totalesActual?: TotalesProyeccion;
  totalesProyectado: TotalesProyeccion;
  mesActualNombre?: string;
  moneda: string;
}

export function ProyeccionTotalesFooter({
  anio,
  totalesActual,
  totalesProyectado,
  mesActualNombre = 'Noviembre',
  moneda,
}: ProyeccionTotalesFooterProps) {
  const tieneHistoricoYFuturo =
    totalesActual &&
    totalesActual.cantidadMeses > 0 &&
    totalesActual.cantidadMeses < totalesProyectado.cantidadMeses;

  return (
    <tfoot className="bg-surface-subtle/80 border-t-2 border-border/80 font-medium text-xs">
      {/* Fila 1: Lo Actual / Ejecutado a la fecha */}
      {tieneHistoricoYFuturo && (
        <tr className="border-b border-border/50 text-muted-foreground bg-surface-subtle/50">
          <td className="py-2.5 px-3.5 font-semibold text-xs tracking-wide">
            <span className="flex items-center gap-1.5 flex-wrap">
              <span>Ejecutado a la fecha</span>
              <StatusBadge tone="neutral" size="xs">
                a {mesActualNombre}
              </StatusBadge>
            </span>
          </td>
          <td className="py-2.5 px-3.5 text-right money-value font-medium text-xs whitespace-nowrap">
            {formatMoney(totalesActual.totalIngresos, moneda)}
          </td>
          <td className="py-2.5 px-3.5 text-right money-value font-medium text-pastel-sky-fg text-xs whitespace-nowrap">
            {formatMoney(totalesActual.totalFijos, moneda)}
          </td>
          <td className="py-2.5 px-3.5 text-right money-value font-medium text-pastel-lavender-fg text-xs whitespace-nowrap">
            {formatMoney(totalesActual.totalPrestamos, moneda)}
          </td>
          <td className="py-2.5 px-3.5 text-right money-value font-medium text-pastel-mint-fg text-xs whitespace-nowrap">
            {formatMoney(totalesActual.totalGastos, moneda)}
          </td>
          <td className="py-2.5 px-3.5 text-right money-value font-medium text-muted-foreground text-xs whitespace-nowrap">
            {formatMoney(totalesActual.totalEgresos, moneda)}
          </td>
          <td className="py-2.5 px-3.5 text-right money-value font-medium text-xs whitespace-nowrap">
            <span className={totalesActual.totalDisponible >= 0 ? 'text-foreground font-semibold' : 'text-pastel-rose-fg'}>
              {formatMoney(totalesActual.totalDisponible, moneda)}
            </span>
          </td>
          <td className="py-2.5 px-3.5 text-center whitespace-nowrap text-xs font-medium money-value">
            {totalesActual.tasaAhorroPromedio.toFixed(0)}%
          </td>
          <td className="py-2.5 px-3.5" />
        </tr>
      )}

      {/* Fila 2: Proyección Esperada del Año Completo */}
      <tr className="font-semibold text-foreground bg-surface-subtle/90">
        <td className="py-3 px-3.5 font-bold text-xs uppercase tracking-wider">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>Proyección Esperada {anio}</span>
            <StatusBadge tone="sky" size="xs">
              Total Año
            </StatusBadge>
          </div>
        </td>
        <td className="py-3 px-3.5 text-right money-value font-bold text-foreground text-sm whitespace-nowrap">
          {formatMoney(totalesProyectado.totalIngresos, moneda)}
        </td>
        <td className="py-3 px-3.5 text-right money-value font-semibold text-pastel-sky-fg text-sm whitespace-nowrap">
          {formatMoney(totalesProyectado.totalFijos, moneda)}
        </td>
        <td className="py-3 px-3.5 text-right money-value font-semibold text-pastel-lavender-fg text-sm whitespace-nowrap">
          {formatMoney(totalesProyectado.totalPrestamos, moneda)}
        </td>
        <td className="py-3 px-3.5 text-right money-value font-semibold text-pastel-mint-fg text-sm whitespace-nowrap">
          {formatMoney(totalesProyectado.totalGastos, moneda)}
        </td>
        <td className="py-3 px-3.5 text-right money-value font-bold text-muted-foreground text-sm whitespace-nowrap">
          {formatMoney(totalesProyectado.totalEgresos, moneda)}
        </td>
        <td className="py-3 px-3.5 text-right money-value font-bold text-sm whitespace-nowrap">
          <span className={totalesProyectado.totalDisponible >= 0 ? 'text-foreground' : 'text-pastel-rose-fg'}>
            {formatMoney(totalesProyectado.totalDisponible, moneda)}
          </span>
        </td>
        <td className="py-3 px-3.5 text-center text-foreground font-bold whitespace-nowrap text-xs money-value">
          {totalesProyectado.tasaAhorroPromedio.toFixed(0)}%
        </td>
        <td className="py-3 px-3.5" />
      </tr>
    </tfoot>
  );
}
