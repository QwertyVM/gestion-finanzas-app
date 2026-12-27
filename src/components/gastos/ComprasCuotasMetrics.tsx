'use client';

import React from 'react';
import { Calendar, CreditCard, Layers, TrendingDown } from 'lucide-react';
import { KpiCard } from '@/components/common/KpiCard';
import { formatMoney } from '@/lib/utils';

interface ComprasCuotasMetricsProps {
  totalCompras: number;
  totalFinanciado: number;
  cuotaMensualSuma: number;
  totalCuotasRestantes: number;
  moneda: string;
}

export function ComprasCuotasMetrics({
  totalCompras,
  totalFinanciado,
  cuotaMensualSuma,
  totalCuotasRestantes,
  moneda,
}: ComprasCuotasMetricsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <KpiCard
        label="Cuota Total / Mes"
        value={formatMoney(cuotaMensualSuma, moneda)}
        subtitle="Impacto fijo mensual en tarjeta"
        icon={<CreditCard className="w-3.5 h-3.5" />}
        tone="indigo"
        highlighted
      />

      <KpiCard
        label="Total Financiado"
        value={formatMoney(totalFinanciado, moneda)}
        subtitle="Suma original de compras diferidas"
        icon={<Layers className="w-3.5 h-3.5" />}
        tone="neutral"
      />

      <KpiCard
        label="Compras Diferidas"
        value={`${totalCompras} compras`}
        subtitle="En ciclo de amortización"
        icon={<Calendar className="w-3.5 h-3.5" />}
        tone="sky"
      />

      <KpiCard
        label="Cuotas por Liquidar"
        value={`${totalCuotasRestantes} cuotas`}
        subtitle="Pendientes en el tiempo"
        icon={<TrendingDown className="w-3.5 h-3.5" />}
        tone="amber"
      />
    </div>
  );
}
