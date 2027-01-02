'use client';

import React from 'react';
import Link from 'next/link';
import type { ResumenDeudaTarjetas } from '@/lib/finanzas-service';
import { formatMoney } from '@/lib/utils';
import { CreditCard, ArrowRight } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { TableShell } from '@/components/common/TableShell';

interface ExecutiveTarjetasResumenProps {
  resumenTarjetas?: ResumenDeudaTarjetas | null;
  moneda: string;
}

export function ExecutiveTarjetasResumen({
  resumenTarjetas,
  moneda,
}: ExecutiveTarjetasResumenProps) {
  if (!resumenTarjetas || resumenTarjetas.tarjetas.length === 0) return null;

  const { tarjetas, totales, tipoCambioUSD } = resumenTarjetas;

  return (
    <SurfaceCard padding="md" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-primary" />
              <span>Estado de Tarjetas de Crédito</span>
            </h2>
            {totales.tieneDolares && (
              <StatusBadge tone="sky" size="xs" className="money-value">
                TC {moneda} {tipoCambioUSD.toFixed(2)}
              </StatusBadge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Pendiente del mes actual, consumos futuros/cuotas y deuda acumulada por tarjeta.
          </p>
        </div>

        <Link href="/gastos" className="btn-secondary px-3 py-1.5 shrink-0 self-start sm:self-auto">
          <span>Ir a Gastos</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <TableShell>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-surface-subtle/80 text-muted-foreground text-xs font-semibold border-b border-border/70">
              <tr>
                <th scope="col" className="py-2.5 px-3">Tarjeta</th>
                <th scope="col" className="py-2.5 px-3 text-right">Por Pagar Mes</th>
                <th scope="col" className="py-2.5 px-3 text-right">Próximo / Cuotas</th>
                <th scope="col" className="py-2.5 px-3 text-right">Deuda Acumulada</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/45">
              {tarjetas.map((t) => (
                <tr key={t.id} className="hover:bg-muted/35 transition-colors">
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-md shrink-0"
                        style={{ backgroundColor: t.color || 'var(--chart-fixed)' }}
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-foreground text-xs sm:text-sm truncate">
                          {t.nombre}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {t.banco} · Corte día {t.diaCorte}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 text-right money-value whitespace-nowrap">
                    <div className="font-semibold text-foreground text-xs sm:text-sm">
                      {formatMoney(t.mesActualPendiente.totalSoles, moneda)}
                    </div>
                    {t.mesActualPendiente.dolaresUSD > 0 && (
                      <div className="text-[10px] text-pastel-sky-fg">
                        Incl. {formatMoney(t.mesActualPendiente.dolaresUSD, '$')}
                      </div>
                    )}
                  </td>

                  <td className="py-2.5 px-3 text-right money-value whitespace-nowrap">
                    <div className="text-foreground text-xs sm:text-sm font-medium">
                      {formatMoney(t.futuroPendiente.totalSoles, moneda)}
                    </div>
                    {t.futuroPendiente.cuotasFuturasConteo > 0 && (
                      <div className="text-[10px] text-muted-foreground">
                        {t.futuroPendiente.cuotasFuturasConteo} cuotas fut.
                      </div>
                    )}
                  </td>

                  <td className="py-2.5 px-3 text-right money-value whitespace-nowrap">
                    <div className="font-bold text-foreground text-xs sm:text-sm">
                      {formatMoney(t.deudaTotalAcumulada.totalSoles, moneda)}
                    </div>
                    <div className="text-[10px] text-muted-foreground">{t.porcentajeDeudaTotal}% del total</div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-surface-subtle/70 border-t border-border/70 text-xs font-semibold">
              <tr>
                <td className="py-2.5 px-3 text-muted-foreground">Total Tarjetas ({tarjetas.length})</td>
                <td className="py-2.5 px-3 text-right money-value text-pastel-amber-fg">
                  {formatMoney(totales.mesActualPendiente.totalSoles, moneda)}
                </td>
                <td className="py-2.5 px-3 text-right money-value text-foreground">
                  {formatMoney(totales.futuroPendiente.totalSoles, moneda)}
                </td>
                <td className="py-2.5 px-3 text-right money-value text-foreground">
                  {formatMoney(totales.deudaTotalAcumulada.totalSoles, moneda)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </TableShell>
    </SurfaceCard>
  );
}
