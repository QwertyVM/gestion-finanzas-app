'use client';

import React from 'react';
import { Wallet } from 'lucide-react';

export interface FloatingIncomeOption {
  id: string;
  concepto: string;
  tipo?: string;
}

interface FloatingIncomeMenuProps {
  ingresos: FloatingIncomeOption[];
  open: boolean;
  loading: boolean;
  onToggleOpen: () => void;
  onSelectIncome: (ingresoId: string | null) => void;
}

export function FloatingIncomeMenu({
  ingresos,
  open,
  loading,
  onToggleOpen,
  onSelectIncome,
}: FloatingIncomeMenuProps) {
  if (!ingresos || ingresos.length <= 1) return null;

  const extraIncomes = ingresos.filter((item) => item.tipo !== 'SUELDO');

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggleOpen}
        disabled={loading}
        aria-expanded={open}
        aria-haspopup="menu"
        className="px-2 sm:px-2.5 py-1.5 bg-muted/80 hover:bg-muted text-foreground rounded-xl text-[11px] sm:text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition disabled:opacity-50 cursor-pointer border border-border/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title="Asignar fuente de pago en lote"
      >
        <Wallet className="w-3.5 h-3.5 text-pastel-amber-fg shrink-0" />
        <span className="hidden min-[480px]:inline">Fuente</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Descontar de fuente de ingreso"
          className="absolute bottom-full mb-2 left-0 sm:left-auto sm:right-0 bg-popover border border-border shadow-xl rounded-2xl p-1.5 min-w-[215px] max-h-60 overflow-y-auto no-scrollbar z-50 text-xs space-y-0.5 animate-in fade-in zoom-in-95"
        >
          <span className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground px-2.5 py-1 block">
            Descontar de
          </span>
          <button
            type="button"
            role="menuitem"
            onClick={() => onSelectIncome(null)}
            className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-muted text-popover-foreground font-medium text-[11px] transition flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="w-2 h-2 rounded-full bg-pastel-mint-fg shrink-0" />
            <span>Sueldo (Por defecto)</span>
          </button>
          {extraIncomes.map((ing) => (
            <button
              key={ing.id}
              type="button"
              role="menuitem"
              onClick={() => onSelectIncome(ing.id)}
              className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-muted text-popover-foreground font-medium text-[11px] transition flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="w-2 h-2 rounded-full bg-pastel-amber-fg shrink-0" />
              <span className="truncate">{ing.concepto}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
