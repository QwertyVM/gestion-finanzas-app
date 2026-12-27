'use client';

import React from 'react';
import Link from 'next/link';
import { formatMoney } from '@/lib/utils';
import { ArrowUpRight, Sparkles } from 'lucide-react';

interface ExecutiveGeneralKpisProps {
  totalIngresos: number;
  sueldoBase: number;
  totalEgresos: number;
  totalPendiente: number;
  totalAdelantado: number;
  disponibleNeto: number;
  disponibleEsPositivo: boolean;
  deudaTotalConsolidada: number;
  prestamosActivosCount: number;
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
  deudaTotalConsolidada,
  prestamosActivosCount,
  moneda,
}: ExecutiveGeneralKpisProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* 1. Ingresos */}
      <Link
        href="/finanzas-mes"
        className="group surface-card-interactive p-4 space-y-2 hover:bg-pastel-mint-bg/40 border-pastel-mint-border/60"
        title="Ver ingresos en Finanzas del Mes"
      >
        <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-pastel-mint-fg" />
            Ingresos
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/60 group-hover:text-pastel-mint-fg transition" />
        </div>
        <div className="text-xl sm:text-2xl font-bold text-foreground money-value">
          {formatMoney(totalIngresos, moneda)}
        </div>
        <span className="text-[11px] text-muted-foreground block">
          Base sueldo: {formatMoney(sueldoBase, moneda)}
        </span>
      </Link>

      {/* 2. Egresos */}
      <Link
        href="/finanzas-mes"
        className="group surface-card-interactive p-4 space-y-2 hover:bg-pastel-sky-bg/40 border-pastel-sky-border/60"
        title="Gestionar egresos en Finanzas del Mes"
      >
        <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-pastel-sky-fg" />
            Egresos
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/60 group-hover:text-pastel-sky-fg transition" />
        </div>
        <div className="text-xl sm:text-2xl font-bold text-foreground money-value">
          {formatMoney(totalEgresos, moneda)}
        </div>
        <div className="text-[11px] text-muted-foreground flex items-center gap-1 flex-wrap">
          <span>{formatMoney(totalPendiente, moneda)} pendientes</span>
          {totalAdelantado > 0 && (
            <span className="inline-flex items-center gap-0.5 text-pastel-amber-fg font-semibold">
              · <Sparkles className="w-2.5 h-2.5" /> {formatMoney(totalAdelantado, moneda)}
            </span>
          )}
        </div>
      </Link>

      {/* 3. Dinero Libre */}
      <Link
        href="/presupuesto-operativo"
        className={`group surface-card-interactive p-4 space-y-2 ${
          disponibleEsPositivo
            ? 'hover:bg-pastel-indigo-bg/40 border-pastel-indigo-border/60'
            : 'hover:bg-pastel-rose-bg/40 border-pastel-rose-border/70'
        }`}
        title="Distribuir remanente en Presupuesto Operativo"
      >
        <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
          <span className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                disponibleEsPositivo ? 'bg-pastel-indigo-fg' : 'bg-pastel-rose-fg'
              }`}
            />
            Dinero Libre
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/60 group-hover:text-pastel-indigo-fg transition" />
        </div>
        <div
          className={`text-xl sm:text-2xl font-bold money-value ${
            disponibleEsPositivo ? 'text-pastel-mint-fg' : 'text-pastel-rose-fg'
          }`}
        >
          {formatMoney(disponibleNeto, moneda)}
        </div>
        <span className="text-[11px] text-muted-foreground block truncate">
          {totalAdelantado > 0 ? 'Disponible neto real de tu sueldo' : 'Ingresos menos egresos netos'}
        </span>
      </Link>

      {/* 4. Deuda en Préstamos */}
      <Link
        href="/fijos-y-prestamos"
        className="group surface-card-interactive p-4 space-y-2 hover:bg-pastel-lavender-bg/40 border-pastel-lavender-border/60"
        title="Ver préstamos y cronogramas de amortización"
      >
        <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-pastel-lavender-fg" />
            Deuda Total
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/60 group-hover:text-pastel-lavender-fg transition" />
        </div>
        <div className="text-xl sm:text-2xl font-bold text-foreground money-value">
          {formatMoney(deudaTotalConsolidada, moneda)}
        </div>
        <span className="text-[11px] text-muted-foreground block">
          {prestamosActivosCount}{' '}
          {prestamosActivosCount === 1 ? 'crédito activo' : 'créditos activos'}
        </span>
      </Link>
    </div>
  );
}
