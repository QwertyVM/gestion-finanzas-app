'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { Receipt, CheckCircle2, Clock, CreditCard } from 'lucide-react';
import { KpiCard } from '@/components/common/KpiCard';

interface GastosKpiStripProps {
  totalGastosMes: number;
  totalPagadoMes: number;
  totalPendienteMes: number;
  totalSiguienteMes: number;
  moneda: string;
  filtroEstadoActual?: string;
  onSelectFiltroKpi?: (estado: string) => void;
  onScrollToSiguiente?: () => void;
}

export function GastosKpiStrip({
  totalGastosMes,
  totalPagadoMes,
  totalPendienteMes,
  totalSiguienteMes,
  moneda,
  filtroEstadoActual,
  onSelectFiltroKpi,
  onScrollToSiguiente,
}: GastosKpiStripProps) {
  const pctLiquidado =
    totalGastosMes > 0 ? Math.round((totalPagadoMes / totalGastosMes) * 100) : 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <KpiCard
        label="Total Facturado"
        value={formatMoney(totalGastosMes, moneda)}
        subtitle="Compromisos del mes · Ver todos"
        icon={<Receipt className="w-3.5 h-3.5" />}
        tone="neutral"
        active={filtroEstadoActual === 'TODOS'}
        onClick={() => onSelectFiltroKpi?.('TODOS')}
      />

      <KpiCard
        label="Pagado / Adelantado"
        value={
          <span className="text-pastel-mint-fg">{formatMoney(totalPagadoMes, moneda)}</span>
        }
        subtitle={`${pctLiquidado}% liquidado · Filtrar`}
        icon={<CheckCircle2 className="w-3.5 h-3.5" />}
        tone="mint"
        active={filtroEstadoActual === 'PAGADO' || filtroEstadoActual === 'ADELANTADO'}
        onClick={() => onSelectFiltroKpi?.('PAGADO')}
      />

      <KpiCard
        label="Pendiente por Pagar"
        value={
          <span className="text-pastel-amber-fg">{formatMoney(totalPendienteMes, moneda)}</span>
        }
        subtitle="Por conciliar en banco · Filtrar"
        icon={<Clock className="w-3.5 h-3.5" />}
        tone="amber"
        active={filtroEstadoActual === 'PENDIENTE'}
        onClick={() => onSelectFiltroKpi?.('PENDIENTE')}
      />

      <KpiCard
        label="Próximo Mes"
        value={formatMoney(totalSiguienteMes, moneda)}
        subtitle="Consumos post-corte (Día 10) · Ver sección"
        icon={<CreditCard className="w-3.5 h-3.5" />}
        tone="indigo"
        onClick={() => onScrollToSiguiente?.()}
      />
    </div>
  );
}
