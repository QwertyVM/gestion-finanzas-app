'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import type { ResumenFijosBackend } from './hooks/useFijosManager';
import { Wallet } from 'lucide-react';

interface FijosDistribucionMetodosProps {
  metodos: ResumenFijosBackend['fijosPorMetodo'];
  totalFijos: number;
  conteoTotal: number;
  filtroMetodo: string;
  onSelectMetodo: (key: string) => void;
  moneda: string;
}

export function FijosDistribucionMetodos({
  metodos,
  totalFijos,
  conteoTotal,
  filtroMetodo,
  onSelectMetodo,
  moneda,
}: FijosDistribucionMetodosProps) {
  if (!metodos || metodos.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground px-0.5">
        <span className="font-semibold uppercase tracking-wider">Cargo de costos fijos por medio de pago</span>
        <span>Clic para filtrar tabla</span>
      </div>

      <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => onSelectMetodo('TODOS')}
          className={`shrink-0 text-left px-3 py-2 rounded-xl border transition cursor-pointer min-w-[130px] ${
            filtroMetodo === 'TODOS'
              ? 'bg-primary-soft/60 border-primary/60 ring-1 ring-primary/25 shadow-2xs'
              : 'bg-card border-border/75 hover:bg-muted/50'
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Wallet className="w-3.5 h-3.5 text-primary" />
            <span>Todos</span>
          </div>
          <div className="money-value text-xs sm:text-sm font-bold text-foreground mt-0.5">
            {formatMoney(totalFijos, moneda)}
          </div>
          <div className="text-[10px] text-muted-foreground">{conteoTotal} conceptos</div>
        </button>

        {metodos.map((m) => {
          const activo = filtroMetodo === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => onSelectMetodo(activo ? 'TODOS' : m.key)}
              className={`shrink-0 text-left px-3 py-2 rounded-xl border transition cursor-pointer min-w-[148px] ${
                activo
                  ? 'bg-primary-soft/60 border-primary/60 ring-1 ring-primary/25 shadow-2xs'
                  : 'bg-card border-border/75 hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-foreground truncate">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                <span className="truncate">{m.label}</span>
              </div>
              <div className="money-value text-xs sm:text-sm font-bold text-foreground mt-0.5">
                {formatMoney(m.total, moneda)}
              </div>
              <div className="flex items-center justify-between text-[10px] text-muted-foreground gap-2">
                <span>{m.conteo} fijos</span>
                <span className="money-value font-semibold">{m.porcentaje}%</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
