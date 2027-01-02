'use client';

import React from 'react';
import Link from 'next/link';
import { formatMoney } from '@/lib/utils';
import { ArrowUpRight, Sparkles, Coins } from 'lucide-react';
import type { ResumenDivisasEgresos } from '@/lib/finanzas-service';
import { StatusBadge } from '@/components/common/StatusBadge';

interface ExecutiveGeneralKpisProps {
  totalIngresos: number;
  sueldoBase: number;
  totalEgresos: number;
  totalPendiente: number;
  totalAdelantado: number;
  disponibleNeto: number;
  disponibleEsPositivo: boolean;
  deudaTarjetasMes: number;
  deudaPrestamos: number;
  prestamosActivosCount: number;
  resumenDivisas?: ResumenDivisasEgresos;
  moneda: string;
}

export function ExecutiveGeneralKpis({
  totalIngresos,
  sueldoBase,
  totalEgresos,
  totalPendiente,
  totalAdelantado,
  disponibleNeto,
  disponibleEsPositivo,
  deudaTarjetasMes,
  deudaPrestamos,
  prestamosActivosCount,
  resumenDivisas,
  moneda,
}: ExecutiveGeneralKpisProps) {
  const porcentajeLibre =
    totalIngresos > 0 ? Math.round((disponibleNeto / totalIngresos) * 100) : 0;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* 1. Ingresos */}
        <Link
          href="/finanzas-mes"
          className="group surface-card-interactive p-4 space-y-1.5 hover:bg-pastel-mint-bg/40 border-pastel-mint-border/60"
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-pastel-mint-fg" />
              Ingresos
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/50 group-hover:text-pastel-mint-fg transition" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-foreground money-value">
            {formatMoney(totalIngresos, moneda)}
          </div>
          <span className="text-[11px] text-muted-foreground block truncate">
            Sueldo base: {formatMoney(sueldoBase, moneda)}
          </span>
        </Link>

        {/* 2. Egresos */}
        <Link
          href="/finanzas-mes"
          className="group surface-card-interactive p-4 space-y-1.5 hover:bg-pastel-sky-bg/40 border-pastel-sky-border/60"
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-pastel-sky-fg" />
              Egresos del Mes
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/50 group-hover:text-pastel-sky-fg transition" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-foreground money-value">
            {formatMoney(totalEgresos, moneda)}
          </div>
          <div className="text-[11px] text-muted-foreground flex items-center gap-1 flex-wrap">
            <span>{formatMoney(totalPendiente, moneda)} pendiente</span>
            {totalAdelantado > 0 && (
              <span className="inline-flex items-center gap-0.5 text-pastel-amber-fg font-semibold">
                · <Sparkles className="w-2.5 h-2.5" /> {formatMoney(totalAdelantado, moneda)}
              </span>
            )}
          </div>
        </Link>

        {/* 3. Saldo Libre Real */}
        <Link
          href="/finanzas-mes"
          className={`group surface-card-interactive p-4 space-y-1.5 ${
            disponibleEsPositivo
              ? 'hover:bg-pastel-indigo-bg/40 border-pastel-indigo-border/60'
              : 'hover:bg-pastel-rose-bg/40 border-pastel-rose-border/70'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  disponibleEsPositivo ? 'bg-pastel-indigo-fg' : 'bg-pastel-rose-fg'
                }`}
              />
              Saldo Libre Real
            </span>
            <span className="text-[11px] money-value font-semibold text-muted-foreground">
              {porcentajeLibre}%
            </span>
          </div>
          <div
            className={`text-xl sm:text-2xl font-bold money-value ${
              disponibleEsPositivo ? 'text-pastel-mint-fg' : 'text-pastel-rose-fg'
            }`}
          >
            {formatMoney(disponibleNeto, moneda)}
          </div>
          <span className="text-[11px] text-muted-foreground block truncate">
            {totalAdelantado > 0 ? 'Sin restar adelantos externos' : 'Ingresos menos egresos del mes'}
          </span>
        </Link>

        {/* 4. Tarjetas por Pagar / Préstamos */}
        <Link
          href={deudaTarjetasMes > 0 ? '/gastos' : '/fijos-y-prestamos'}
          className="group surface-card-interactive p-4 space-y-1.5 hover:bg-pastel-lavender-bg/40 border-pastel-lavender-border/60"
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-pastel-lavender-fg" />
              Tarjetas por Pagar
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/50 group-hover:text-pastel-lavender-fg transition" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-foreground money-value">
            {formatMoney(deudaTarjetasMes, moneda)}
          </div>
          <span className="text-[11px] text-muted-foreground block truncate">
            {prestamosActivosCount > 0
              ? `Préstamos saldo: ${formatMoney(deudaPrestamos, moneda)}`
              : 'Pendiente este mes en tarjetas'}
          </span>
        </Link>
      </div>

      {/* Micro-strip de divisas solo cuando el periodo tiene consumos en USD */}
      {resumenDivisas?.tieneMultiplesMonedas && (
        <div className="px-3.5 py-2 rounded-xl bg-surface-subtle border border-border/70 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Coins className="w-3.5 h-3.5 text-pastel-sky-fg shrink-0" />
            <span className="font-medium text-foreground">Multimoneda del mes</span>
            <span className="text-[11px]">TC {moneda} {resumenDivisas.dolares.tipoCambio.toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge tone="neutral" size="xs" className="money-value bg-card">
              Soles: {formatMoney(resumenDivisas.soles.total, moneda)} ({resumenDivisas.soles.porcentaje}%)
            </StatusBadge>
            <StatusBadge tone="sky" size="xs" className="money-value">
              USD: {formatMoney(resumenDivisas.dolares.totalUSD, '$')} ≈ {formatMoney(resumenDivisas.dolares.total, moneda)}
            </StatusBadge>
          </div>
        </div>
      )}
    </div>
  );
}
