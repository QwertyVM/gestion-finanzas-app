'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import type { ResumenGastosOperacion } from '@/lib/finanzas-service';
import { CreditCard, Wallet } from 'lucide-react';

interface GastosMediosStripProps {
  porMedioPago: ResumenGastosOperacion['porMedioPago'];
  totalMes: number;
  conteoTotal: number;
  filtroTarjeta: string;
  onSelectMedio: (key: string) => void;
  moneda: string;
}

export function GastosMediosStrip({
  porMedioPago,
  totalMes,
  conteoTotal,
  filtroTarjeta,
  onSelectMedio,
  moneda,
}: GastosMediosStripProps) {
  if (porMedioPago.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground px-0.5">
        <span className="font-semibold uppercase tracking-wider">Consumo por medio de pago</span>
        <span>Clic para filtrar movimientos</span>
      </div>

      <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => onSelectMedio('TODAS')}
          className={`shrink-0 text-left px-3.5 py-2.5 rounded-xl border transition cursor-pointer min-w-[138px] ${
            filtroTarjeta === 'TODAS'
              ? 'bg-primary-soft/60 border-primary/60 ring-1 ring-primary/25 shadow-2xs'
              : 'bg-card border-border/75 hover:bg-muted/50'
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Wallet className="w-3.5 h-3.5 text-primary" />
            <span>Todos los medios</span>
          </div>
          <div className="money-value text-sm font-bold text-foreground mt-1">
            {formatMoney(totalMes, moneda)}
          </div>
          <div className="text-[10px] text-muted-foreground mt-0.5">{conteoTotal} mov.</div>
        </button>

        {porMedioPago.map((m) => {
          const isSelected = filtroTarjeta === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => onSelectMedio(isSelected ? 'TODAS' : m.key)}
              className={`shrink-0 text-left px-3.5 py-2.5 rounded-xl border transition cursor-pointer min-w-[155px] ${
                isSelected
                  ? 'bg-primary-soft/60 border-primary/60 ring-1 ring-primary/25 shadow-2xs'
                  : 'bg-card border-border/75 hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-foreground truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: m.color }}
                />
                <span className="truncate">{m.label}</span>
                {m.tipo === 'TARJETA' && (
                  <CreditCard className="w-3 h-3 text-muted-foreground/70 shrink-0 ml-auto" />
                )}
              </div>
              <div className="money-value text-sm font-bold text-foreground mt-1">
                {formatMoney(m.total, moneda)}
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center justify-between gap-2">
                <span>{m.conteo} mov.</span>
                {m.montoUSD > 0 ? (
                  <span className="text-pastel-sky-fg font-medium money-value">
                    ${m.montoUSD.toFixed(0)} USD
                  </span>
                ) : m.pendiente > 0 ? (
                  <span className="text-pastel-amber-fg money-value">
                    Pend: {formatMoney(m.pendiente, moneda)}
                  </span>
                ) : (
                  <span className="text-pastel-mint-fg">Al día</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
