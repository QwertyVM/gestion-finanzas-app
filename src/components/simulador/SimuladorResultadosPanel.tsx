'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { TableShell } from '@/components/common/TableShell';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SimuladorComparativaMobile } from './SimuladorComparativaMobile';

interface SimuladorResultadosPanelProps {
  resultado: any;
  moneda: string;
}

export function SimuladorResultadosPanel({ resultado, moneda }: SimuladorResultadosPanelProps) {
  if (!resultado) return null;

  return (
    <div className="lg:col-span-2 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* OPCIÓN 1: REDUCIR PLAZO */}
        <SurfaceCard padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <StatusBadge tone="indigo" size="xs">
              Menor tiempo
            </StatusBadge>
          </div>

          <div>
            <h3 className="font-semibold text-foreground text-sm">Opción A: Reducir Plazo</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Mantienes tu cuota pero terminas de pagar antes.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-pastel-indigo-bg/60 border border-pastel-indigo-border">
            <span className="text-[10px] font-medium text-pastel-indigo-fg block">
              Ahorro en Intereses:
            </span>
            <div className="text-xl font-bold money-value text-pastel-indigo-fg mt-0.5">
              ~ {formatMoney(resultado.opcionPlazo.interesAhorradoAproximado, moneda)}
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-muted-foreground pt-1">
            <div className="flex items-center justify-between">
              <span>Meses ahorrados:</span>
              <span className="font-semibold text-foreground">
                {resultado.opcionPlazo.mesesAhorrados} meses antes
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Nuevas cuotas:</span>
              <span className="font-semibold text-foreground">
                {resultado.opcionPlazo.nuevasCuotasRestantes} cuotas
              </span>
            </div>
          </div>
        </SurfaceCard>

        {/* OPCIÓN 2: REDUCIR CUOTA */}
        <SurfaceCard padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <StatusBadge tone="mint" size="xs">
              Mayor liquidez
            </StatusBadge>
          </div>

          <div>
            <h3 className="font-semibold text-foreground text-sm">Opción B: Reducir Cuota</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Mantienes el plazo pero la cuota mensual disminuye.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-pastel-mint-bg/60 border border-pastel-mint-border">
            <span className="text-[10px] font-medium text-pastel-mint-fg block">
              Nueva Cuota Mensual:
            </span>
            <div className="text-xl font-bold money-value text-pastel-mint-fg mt-0.5">
              {formatMoney(resultado.opcionCuota.nuevaCuotaMensual, moneda)}
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-muted-foreground pt-1">
            <div className="flex items-center justify-between">
              <span>Alivio mensual:</span>
              <span className="money-value font-semibold text-pastel-mint-fg">
                + {formatMoney(resultado.opcionCuota.ahorroMensual, moneda)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Intereses ahorrados:</span>
              <span className="money-value text-foreground">
                ~ {formatMoney(resultado.opcionCuota.interesAhorradoAproximado, moneda)}
              </span>
            </div>
          </div>
        </SurfaceCard>
      </div>

      {/* COMPARATIVA DE ESCENARIOS */}
      <TableShell
        header={
          <h3 className="font-semibold text-foreground text-xs uppercase tracking-wider">
            Comparativa de Escenarios
          </h3>
        }
      >
        {/* Vista Móvil: Métricas comparativas limpias */}
        <SimuladorComparativaMobile resultado={resultado} moneda={moneda} />

        {/* Vista Desktop: Tabla comparativa real */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-surface-subtle/80 text-muted-foreground text-[11px] border-b border-border/70">
              <tr>
                <th scope="col" className="py-2.5 px-3.5 font-semibold text-foreground">
                  Concepto
                </th>
                <th scope="col" className="py-2.5 px-3.5 text-center font-semibold">
                  Actual
                </th>
                <th scope="col" className="py-2.5 px-3.5 text-center font-semibold text-pastel-indigo-fg">
                  Opción A (Plazo)
                </th>
                <th scope="col" className="py-2.5 px-3.5 text-center font-semibold text-pastel-mint-fg">
                  Opción B (Cuota)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/45">
              <tr className="hover:bg-muted/35 transition">
                <td className="py-2.5 px-3.5 font-medium text-foreground">Cuota Mensual</td>
                <td className="py-2.5 px-3.5 text-center text-foreground money-value">
                  {formatMoney(resultado.cuotaActual, moneda)}
                </td>
                <td className="py-2.5 px-3.5 text-center text-foreground money-value">
                  {formatMoney(resultado.cuotaActual, moneda)}
                </td>
                <td className="py-2.5 px-3.5 text-center font-semibold text-pastel-mint-fg money-value">
                  {formatMoney(resultado.opcionCuota.nuevaCuotaMensual, moneda)}
                </td>
              </tr>
              <tr className="hover:bg-muted/35 transition">
                <td className="py-2.5 px-3.5 font-medium text-foreground">Cuotas Restantes</td>
                <td className="py-2.5 px-3.5 text-center text-muted-foreground">
                  {resultado.cuotasRestantes}
                </td>
                <td className="py-2.5 px-3.5 text-center font-semibold text-pastel-indigo-fg">
                  {resultado.opcionPlazo.nuevasCuotasRestantes}
                </td>
                <td className="py-2.5 px-3.5 text-center text-muted-foreground">
                  {resultado.cuotasRestantes}
                </td>
              </tr>
              <tr className="hover:bg-muted/35 transition">
                <td className="py-2.5 px-3.5 font-medium text-foreground">Tiempo Ahorrado</td>
                <td className="py-2.5 px-3.5 text-center text-muted-foreground">—</td>
                <td className="py-2.5 px-3.5 text-center font-semibold text-pastel-indigo-fg">
                  {resultado.opcionPlazo.mesesAhorrados} meses
                </td>
                <td className="py-2.5 px-3.5 text-center text-muted-foreground">—</td>
              </tr>
              <tr className="hover:bg-muted/35 transition">
                <td className="py-2.5 px-3.5 font-medium text-foreground">Intereses Ahorrados</td>
                <td className="py-2.5 px-3.5 text-center text-muted-foreground">—</td>
                <td className="py-2.5 px-3.5 text-center font-semibold text-pastel-indigo-fg money-value">
                  ~ {formatMoney(resultado.opcionPlazo.interesAhorradoAproximado, moneda)}
                </td>
                <td className="py-2.5 px-3.5 text-center font-semibold text-pastel-mint-fg money-value">
                  ~ {formatMoney(resultado.opcionCuota.interesAhorradoAproximado, moneda)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </TableShell>
    </div>
  );
}
