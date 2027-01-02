'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import type { MedioPagoDesgloseItem } from '@/lib/finanzas-service';
import { StatusBadge } from '@/components/common/StatusBadge';

interface ExecutivePaymentMethodBreakdownProps {
  canales: MedioPagoDesgloseItem[];
  seleccionadoId: string | null;
  onSelect: (id: string | null) => void;
  moneda: string;
}

export function ExecutivePaymentMethodBreakdown({
  canales,
  seleccionadoId,
  onSelect,
  moneda,
}: ExecutivePaymentMethodBreakdownProps) {
  const canalSeleccionado = seleccionadoId
    ? canales.find((c) => c.id === seleccionadoId) || null
    : null;

  return (
    <div className="space-y-3 pt-3 border-t border-border/60">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {canales.slice(0, 6).map((c) => {
          const activo = seleccionadoId === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelect(activo ? null : c.id)}
              className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                activo
                  ? 'bg-primary-soft/50 border-primary/60 ring-1 ring-primary/25'
                  : 'bg-surface-subtle/80 border-border/60 hover:bg-muted/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: c.color }}
                  />
                  <span className="text-xs font-semibold text-foreground truncate">{c.nombre}</span>
                </span>
                <span className="money-value text-xs font-bold text-foreground shrink-0">
                  {formatMoney(c.total, moneda)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-1">
                <span className="truncate">
                  {c.conteo} mov. · Pend: {formatMoney(c.totalPendiente, moneda)}
                </span>
                <span className="money-value font-semibold shrink-0">{c.porcentaje}%</span>
              </div>
            </button>
          );
        })}
      </div>

      {canalSeleccionado && (
        <div className="p-3 rounded-xl bg-pastel-indigo-bg/45 border border-pastel-indigo-border/70 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-foreground">
            Composición de {canalSeleccionado.nombre}:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] money-value">
            {canalSeleccionado.desglose.fijos > 0 && (
              <StatusBadge tone="indigo" size="xs">
                Fijos: {formatMoney(canalSeleccionado.desglose.fijos, moneda)}
              </StatusBadge>
            )}
            {canalSeleccionado.desglose.cuotas > 0 && (
              <StatusBadge tone="amber" size="xs">
                Cuotas: {formatMoney(canalSeleccionado.desglose.cuotas, moneda)}
              </StatusBadge>
            )}
            {canalSeleccionado.desglose.variables > 0 && (
              <StatusBadge tone="rose" size="xs">
                Variables: {formatMoney(canalSeleccionado.desglose.variables, moneda)}
              </StatusBadge>
            )}
            {canalSeleccionado.desglose.prestamos > 0 && (
              <StatusBadge tone="lavender" size="xs">
                Préstamos: {formatMoney(canalSeleccionado.desglose.prestamos, moneda)}
              </StatusBadge>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
