'use client';

import React from 'react';
import type { MontoMonedaDesglose, TarjetaDeudaDetalle } from '@/lib/finanzas-service';
import { formatMoney } from '@/lib/utils';
import { CreditCard, CheckCircle2, Layers } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';

interface ExecutiveTarjetaDeudaCardProps {
  tarjeta: TarjetaDeudaDetalle;
  moneda: string;
}

function MonedaDesgloseRows({
  data,
  moneda,
}: {
  data: MontoMonedaDesglose;
  moneda: string;
}) {
  return (
    <div className="space-y-1 pt-1.5 border-t border-border/50 text-[11px]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground">Soles (PEN)</span>
        <span className="money-value font-semibold text-foreground">
          {formatMoney(data.soles, moneda)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-pastel-sky-fg font-medium">Dólares (USD)</span>
        <span className="money-value font-semibold text-foreground">
          {formatMoney(data.dolaresUSD, '$')}
          {data.dolaresUSD > 0 && (
            <span className="text-[10px] font-normal text-muted-foreground ml-1">
              (≈ {formatMoney(data.dolaresEnSoles, moneda)})
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

export function ExecutiveTarjetaDeudaCard({
  tarjeta: t,
  moneda,
}: ExecutiveTarjetaDeudaCardProps) {
  const mesAlDia = t.mesActualPendiente.totalSoles <= 0;
  const sinDeudaTotal = t.deudaTotalAcumulada.totalSoles <= 0;

  return (
    <div className="p-4 rounded-2xl bg-surface-subtle/80 border border-border/80 space-y-3.5 transition hover:border-border">
      {/* Cabecera de la tarjeta */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 shadow-2xs"
            style={{ backgroundColor: t.color || '#6366f1' }}
          >
            <CreditCard className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-semibold text-foreground truncate">{t.nombre}</span>
              {t.ultimosCuatro && (
                <span className="text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-px rounded-md border border-border/60">
                  •••• {t.ultimosCuatro}
                </span>
              )}
            </div>
            <span className="text-[11px] text-muted-foreground block truncate">
              {t.banco} · Corte día {t.diaCorte} · Pago día {t.diaPago}
            </span>
          </div>
        </div>

        {sinDeudaTotal ? (
          <StatusBadge tone="mint" size="xs">
            <CheckCircle2 className="w-3 h-3" />
            <span>Sin deuda</span>
          </StatusBadge>
        ) : (
          <StatusBadge tone="indigo" size="xs" className="money-value shrink-0">
            {t.porcentajeDeudaTotal}% del total
          </StatusBadge>
        )}
      </div>

      {/* Bloques paralelos: Pendiente Mes Actual vs Deuda Total Acumulada */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="p-3 rounded-xl bg-card border border-border/70 space-y-1.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Por pagar este mes
            </span>
            {mesAlDia ? (
              <StatusBadge tone="mint" size="xs">
                Al día
              </StatusBadge>
            ) : (
              <StatusBadge tone="amber" size="xs">
                {t.mesActualPendiente.conteo} pend.
              </StatusBadge>
            )}
          </div>
          <div
            className={`money-value text-base sm:text-lg font-bold ${
              mesAlDia ? 'text-pastel-mint-fg' : 'text-foreground'
            }`}
          >
            {formatMoney(t.mesActualPendiente.totalSoles, moneda)}
          </div>
          <MonedaDesgloseRows data={t.mesActualPendiente} moneda={moneda} />
          {t.mesActualPagado.totalSoles > 0 && (
            <div className="text-[10px] text-pastel-mint-fg pt-0.5 money-value">
              Pagado/Adel.: {formatMoney(t.mesActualPagado.totalSoles, moneda)}
            </div>
          )}
        </div>

        <div className="p-3 rounded-xl bg-card border border-border/70 space-y-1.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Deuda total acumulada
            </span>
            {t.futuroPendiente.conteo > 0 && (
              <StatusBadge tone="lavender" size="xs">
                <Layers className="w-2.5 h-2.5" />
                <span>+{t.futuroPendiente.conteo} fut.</span>
              </StatusBadge>
            )}
          </div>
          <div className="money-value text-base sm:text-lg font-bold text-foreground">
            {formatMoney(t.deudaTotalAcumulada.totalSoles, moneda)}
          </div>
          <MonedaDesgloseRows data={t.deudaTotalAcumulada} moneda={moneda} />
          {t.futuroPendiente.totalSoles > 0 && (
            <div className="text-[10px] text-muted-foreground pt-0.5 money-value">
              Futuro/Cuotas: {formatMoney(t.futuroPendiente.totalSoles, moneda)}
            </div>
          )}
        </div>
      </div>

      {/* Barra sutil de participación */}
      {!sinDeudaTotal && (
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, Math.max(4, t.porcentajeDeudaTotal))}%`,
              backgroundColor: t.color || 'var(--chart-fixed)',
            }}
          />
        </div>
      )}
    </div>
  );
}
