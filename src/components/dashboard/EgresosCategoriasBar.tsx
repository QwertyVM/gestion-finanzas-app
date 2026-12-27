'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { Home, Landmark, Layers, Banknote } from 'lucide-react';

export interface TotalesPorClasificacion {
  total: number;
  fijos: number;
  conteoFijos: number;
  porcentajeFijos: number;
  prestamos: number;
  conteoPrestamos: number;
  porcentajePrestamos: number;
  cuotas: number;
  conteoCuotas: number;
  porcentajeCuotas: number;
  variables: number;
  conteoVariables: number;
  porcentajeVariables: number;
}

interface EgresosCategoriasBarProps {
  totales?: TotalesPorClasificacion | null;
  filtroEgreso: 'TODOS' | 'FIJOS' | 'PRESTAMOS' | 'CUOTAS' | 'VARIABLES';
  onSelectFiltroEgreso: (f: 'TODOS' | 'FIJOS' | 'PRESTAMOS' | 'CUOTAS' | 'VARIABLES') => void;
  moneda: string;
}

export function EgresosCategoriasBar({
  totales,
  filtroEgreso,
  onSelectFiltroEgreso,
  moneda,
}: EgresosCategoriasBarProps) {
  if (!totales) return null;

  const items: Array<{
    key: 'FIJOS' | 'PRESTAMOS' | 'CUOTAS' | 'VARIABLES';
    label: string;
    monto: number;
    count: number;
    countLabel: string;
    pct: number;
    Icon: React.ElementType;
    chartVar: string;
    activeClass: string;
    titleClass: string;
  }> = [
    {
      key: 'FIJOS',
      label: 'Costos Fijos',
      monto: totales.fijos,
      count: totales.conteoFijos,
      countLabel: 'fijos',
      pct: totales.porcentajeFijos,
      Icon: Home,
      chartVar: 'var(--chart-available)',
      activeClass: 'border-pastel-sky-border bg-pastel-sky-bg shadow-xs ring-2 ring-pastel-sky-border/50',
      titleClass: 'text-pastel-sky-fg',
    },
    {
      key: 'PRESTAMOS',
      label: 'Préstamos',
      monto: totales.prestamos,
      count: totales.conteoPrestamos,
      countLabel: 'deudas',
      pct: totales.porcentajePrestamos,
      Icon: Landmark,
      chartVar: 'var(--chart-loan)',
      activeClass: 'border-pastel-lavender-border bg-pastel-lavender-bg shadow-xs ring-2 ring-pastel-lavender-border/50',
      titleClass: 'text-pastel-lavender-fg',
    },
    {
      key: 'CUOTAS',
      label: 'Cuotas Tarjeta',
      monto: totales.cuotas,
      count: totales.conteoCuotas,
      countLabel: 'compras',
      pct: totales.porcentajeCuotas,
      Icon: Layers,
      chartVar: 'var(--chart-fixed)',
      activeClass: 'border-pastel-indigo-border bg-pastel-indigo-bg shadow-xs ring-2 ring-pastel-indigo-border/50',
      titleClass: 'text-pastel-indigo-fg',
    },
    {
      key: 'VARIABLES',
      label: 'Gastos Variables',
      monto: totales.variables,
      count: totales.conteoVariables,
      countLabel: 'gastos',
      pct: totales.porcentajeVariables,
      Icon: Banknote,
      chartVar: 'var(--chart-income)',
      activeClass: 'border-pastel-mint-border bg-pastel-mint-bg shadow-xs ring-2 ring-pastel-mint-border/50',
      titleClass: 'text-pastel-mint-fg',
    },
  ];

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-foreground tracking-tight">
          Distribución por Categoría
        </span>
        <span className="money-value text-muted-foreground font-medium">
          Total: {formatMoney(totales.total, moneda)}
        </span>
      </div>

      <div className="w-full h-2 rounded-full bg-muted/70 overflow-hidden flex shadow-2xs">
        {items.map(
          (it) =>
            it.pct > 0 && (
              <div
                key={it.key}
                style={{ width: `${it.pct}%`, backgroundColor: it.chartVar }}
                className="h-full transition-all duration-300"
                title={`${it.label}: ${it.pct}%`}
              />
            )
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5 text-xs">
        {items.map((it) => {
          const isActive = filtroEgreso === it.key;
          const Icon = it.Icon;
          return (
            <button
              key={it.key}
              type="button"
              onClick={() => onSelectFiltroEgreso(isActive ? 'TODOS' : it.key)}
              className={`p-2.5 rounded-xl border text-left transition-all active:scale-[0.98] cursor-pointer ${
                isActive ? it.activeClass : 'border-border/70 bg-surface-subtle/50 hover:bg-muted/50'
              }`}
            >
              <div className={`flex items-center gap-1.5 font-semibold text-xs ${it.titleClass}`}>
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{it.label}</span>
              </div>
              <div className="money-value font-bold text-foreground text-xs sm:text-sm mt-0.5">
                {formatMoney(it.monto, moneda)}
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                {it.count} {it.countLabel} · {it.pct}%
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
