'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';

interface SimuladorComparativaMobileProps {
  resultado: any;
  moneda: string;
}

export function SimuladorComparativaMobile({
  resultado,
  moneda,
}: SimuladorComparativaMobileProps) {
  const metricas = [
    {
      titulo: 'Cuota Mensual',
      actual: formatMoney(resultado.cuotaActual, moneda),
      opcionA: formatMoney(resultado.cuotaActual, moneda),
      opcionB: formatMoney(resultado.opcionCuota.nuevaCuotaMensual, moneda),
    },
    {
      titulo: 'Cuotas Restantes',
      actual: `${resultado.cuotasRestantes}`,
      opcionA: `${resultado.opcionPlazo.nuevasCuotasRestantes}`,
      opcionB: `${resultado.cuotasRestantes}`,
    },
    {
      titulo: 'Tiempo Ahorrado',
      actual: '—',
      opcionA: `${resultado.opcionPlazo.mesesAhorrados} meses`,
      opcionB: '—',
    },
    {
      titulo: 'Intereses Ahorrados',
      actual: '—',
      opcionA: `~ ${formatMoney(resultado.opcionPlazo.interesAhorradoAproximado, moneda)}`,
      opcionB: `~ ${formatMoney(resultado.opcionCuota.interesAhorradoAproximado, moneda)}`,
    },
  ];

  return (
    <div className="md:hidden divide-y divide-border/45 text-xs">
      {metricas.map((m) => (
        <div key={m.titulo} className="p-3 space-y-1.5">
          <span className="font-semibold text-foreground text-xs block">{m.titulo}</span>
          <div className="grid grid-cols-3 gap-2 text-center pt-0.5">
            <div className="p-1.5 rounded-xl bg-surface-subtle border border-border/60">
              <span className="text-[10px] text-muted-foreground block">Actual</span>
              <span className="money-value font-semibold text-foreground text-[11px] truncate block">
                {m.actual}
              </span>
            </div>
            <div className="p-1.5 rounded-xl bg-pastel-indigo-bg border border-pastel-indigo-border">
              <span className="text-[10px] text-pastel-indigo-fg font-medium block">Plazo</span>
              <span className="money-value font-bold text-pastel-indigo-fg text-[11px] truncate block">
                {m.opcionA}
              </span>
            </div>
            <div className="p-1.5 rounded-xl bg-pastel-mint-bg border border-pastel-mint-border">
              <span className="text-[10px] text-pastel-mint-fg font-medium block">Cuota</span>
              <span className="money-value font-bold text-pastel-mint-fg text-[11px] truncate block">
                {m.opcionB}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
