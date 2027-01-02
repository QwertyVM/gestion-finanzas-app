'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { Layers, CalendarClock, CreditCard, Wallet } from 'lucide-react';
import { KpiCard } from '@/components/common/KpiCard';

interface ComprasCuotasMetricsProps {
  totalCompras: number;
  totalFinanciado: number;
  saldoPendienteTotal: number;
  cuotaMensualSuma: number;
  totalCuotasRestantes: number;
  moneda: string;
}

export function ComprasCuotasMetrics({
  totalCompras,
  totalFinanciado,
  saldoPendienteTotal,
  cuotaMensualSuma,
  totalCuotasRestantes,
  moneda,
}: ComprasCuotasMetricsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <KpiCard
        label="Cuota Mensual Total"
        value={formatMoney(cuotaMensualSuma, moneda)}
        subtitle={`${totalCompras} ${totalCompras === 1 ? 'compra activa' : 'compras activas'}`}
        icon={<CreditCard className="w-3.5 h-3.5" />}
        tone="indigo"
        highlighted
      />
      <KpiCard
        label="Saldo Pendiente"
        value={<span className="text-pastel-amber-fg">{formatMoney(saldoPendienteTotal, moneda)}</span>}
        subtitle={`${totalCuotasRestantes} cuotas por pagar`}
        icon={<Wallet className="w-3.5 h-3.5" />}
        tone="amber"
      />
      <KpiCard
        label="Total Financiado"
        value={formatMoney(totalFinanciado, moneda)}
        subtitle="Valor original de las compras"
        icon={<Layers className="w-3.5 h-3.5" />}
        tone="sky"
      />
      <KpiCard
        label="Cuotas Restantes"
        value={`${totalCuotasRestantes}`}
        subtitle="Cuotas futuras pendientes"
        icon={<CalendarClock className="w-3.5 h-3.5" />}
        tone="lavender"
      />
    </div>
  );
}
