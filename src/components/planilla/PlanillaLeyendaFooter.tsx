'use client';

import React from 'react';
import { Check, Zap } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';

interface PlanillaLeyendaFooterProps {
  moneda: string;
  tipoCambioUSD: number;
}

export function PlanillaLeyendaFooter({
  moneda,
  tipoCambioUSD,
}: PlanillaLeyendaFooterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded border border-border bg-card" />
          Pendiente
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-pastel-mint-bg border border-pastel-mint-border inline-flex items-center justify-center">
            <Check className="w-2.5 h-2.5 text-pastel-mint-fg" />
          </span>
          Pagado
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-pastel-lavender-bg border border-pastel-lavender-border inline-flex items-center justify-center">
            <Zap className="w-2.5 h-2.5 text-pastel-lavender-fg" />
          </span>
          Adelantado (no descuenta del Resto)
        </span>
        <span className="hidden md:inline text-border">|</span>
        <span className="inline-flex items-center gap-1.5" title="Todos los compromisos del mes están pagados">
          <span className="w-2.5 h-2.5 rounded-full bg-pastel-mint-fg" />
          Mes pagado
        </span>
        <span className="inline-flex items-center gap-1.5" title="Mes actual o primeros 5 días del mes próximo">
          <span className="w-2.5 h-2.5 rounded-full bg-pastel-amber-fg" />
          En plazo
        </span>
        <span className="inline-flex items-center gap-1.5" title="Plazo vencido con pagos pendientes">
          <span className="w-2.5 h-2.5 rounded-full bg-pastel-rose-fg" />
          Atrasado
        </span>
        <span className="inline-flex items-center gap-1.5" title="Mes futuro que aún no corresponde pagar">
          <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground/60" />
          Próximo
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden sm:inline text-muted-foreground/80">
          Tip: clic en el check para marcar pagado en 1 clic · clic en el monto para editar
        </span>
        <span className="inline-flex items-center gap-1.5 money-value">
          <StatusBadge tone="sky" size="xs">
            USD
          </StatusBadge>
          TC {moneda} {tipoCambioUSD.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
