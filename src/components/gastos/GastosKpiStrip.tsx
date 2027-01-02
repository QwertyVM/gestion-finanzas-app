'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import type { ResumenGastosOperacion } from '@/lib/finanzas-service';
import { Receipt, CheckCircle2, Clock, CalendarClock } from 'lucide-react';
import { KpiCard } from '@/components/common/KpiCard';

interface GastosKpiStripProps {
  resumenGastos?: ResumenGastosOperacion;
  moneda: string;
  filtroEstadoActual: string;
  onSelectFiltroKpi: (estado: string) => void;
  onGoProximoCorte: () => void;
}

export function GastosKpiStrip({
  resumenGastos,
  moneda,
  filtroEstadoActual,
  onSelectFiltroKpi,
  onGoProximoCorte,
}: GastosKpiStripProps) {
  const totalMes = resumenGastos?.totalMes ?? 0;
  const totalLiquidado = resumenGastos?.totalLiquidado ?? 0;
  const totalPendiente = resumenGastos?.totalPendiente ?? 0;
  const totalSiguiente = resumenGastos?.totalSiguienteMes ?? 0;
  const pctLiquidado = resumenGastos?.porcentajeLiquidado ?? 0;
  const conteoTotal = resumenGastos?.conteoTotal ?? 0;
  const conteoPendiente = resumenGastos?.conteoPendiente ?? 0;
  const conteoSiguiente = resumenGastos?.conteoSiguienteMes ?? 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <KpiCard
        label="Consumos del Mes"
        value={formatMoney(totalMes, moneda)}
        subtitle={`${conteoTotal} movimientos · Ver todos`}
        icon={<Receipt className="w-3.5 h-3.5" />}
        tone="neutral"
        active={filtroEstadoActual === 'TODOS'}
        onClick={() => onSelectFiltroKpi('TODOS')}
      />

      <KpiCard
        label="Por Pagar"
        value={<span className="text-pastel-amber-fg">{formatMoney(totalPendiente, moneda)}</span>}
        subtitle={`${conteoPendiente} pendientes · Filtrar`}
        icon={<Clock className="w-3.5 h-3.5" />}
        tone="amber"
        active={filtroEstadoActual === 'PENDIENTE'}
        onClick={() => onSelectFiltroKpi('PENDIENTE')}
      />

      <KpiCard
        label="Liquidado"
        value={<span className="text-pastel-mint-fg">{formatMoney(totalLiquidado, moneda)}</span>}
        subtitle={`${pctLiquidado}% pagado / adelantado`}
        icon={<CheckCircle2 className="w-3.5 h-3.5" />}
        tone="mint"
        active={filtroEstadoActual === 'PAGADO' || filtroEstadoActual === 'ADELANTADO'}
        onClick={() => onSelectFiltroKpi('PAGADO')}
      />

      <KpiCard
        label="Próximo Corte"
        value={formatMoney(totalSiguiente, moneda)}
        subtitle={`${conteoSiguiente} compras post-corte · Ver`}
        icon={<CalendarClock className="w-3.5 h-3.5" />}
        tone="indigo"
        onClick={onGoProximoCorte}
      />
    </div>
  );
}
