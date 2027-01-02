'use client';

import React from 'react';
import { formatMoney, formatPeriodoLabel } from '@/lib/utils';
import { ChevronDown, ChevronUp, Trash2, Loader2 } from 'lucide-react';
import { TableShell } from '@/components/common/TableShell';
import { StatusBadge } from '@/components/common/StatusBadge';

interface ComprasCuotasTableProps {
  compras: any[];
  moneda: string;
  compraDesplegada: string | null;
  deletingCompraId: string | null;
  onToggleDesplegar: (padreId: string) => void;
  onEliminarCompraCompleta: (compra: any) => void;
}

export function ComprasCuotasTable({
  compras,
  moneda,
  compraDesplegada,
  deletingCompraId,
  onToggleDesplegar,
  onEliminarCompraCompleta,
}: ComprasCuotasTableProps) {
  return (
    <TableShell>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-surface-subtle/80 text-muted-foreground text-xs font-semibold border-b border-border/70">
            <tr>
              <th scope="col" className="py-2.5 px-3">Compra & Tarjeta</th>
              <th scope="col" className="py-2.5 px-3">Avance</th>
              <th scope="col" className="py-2.5 px-3 text-right">Cuota / Mes</th>
              <th scope="col" className="py-2.5 px-3 text-right">Saldo Pendiente</th>
              <th scope="col" className="py-2.5 px-3 text-right">Total Compra</th>
              <th scope="col" className="py-2.5 px-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/45">
            {compras.map((c) => {
              const abierta = compraDesplegada === c.padreId;
              const eliminando = deletingCompraId === c.padreId;
              const progreso = Math.min(100, c.porcentajeProgreso || 0);

              return (
                <React.Fragment key={c.padreId || c.conceptoBase}>
                  <tr
                    onClick={() => onToggleDesplegar(c.padreId)}
                    className="hover:bg-muted/35 transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-foreground text-xs sm:text-sm truncate max-w-[230px]">
                        {c.conceptoBase}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-muted-foreground flex-wrap">
                        <span className="inline-flex items-center gap-1">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: c.tarjetaColor || '#818cf8' }}
                          />
                          <span>{c.tarjetaNombre}</span>
                        </span>
                        <span>·</span>
                        <span>{c.categoriaNombre}</span>
                        {c.ultimoPeriodo && (
                          <>
                            <span>·</span>
                            <span className="capitalize">Fin {formatPeriodoLabel(c.ultimoPeriodo)}</span>
                          </>
                        )}
                      </div>
                    </td>

                    <td className="py-2.5 px-3">
                      <div className="w-32 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-foreground money-value">
                            {c.cuotaActual}/{c.totalCuotas}
                          </span>
                          <span className="text-muted-foreground money-value">{progreso}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${progreso}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-right money-value font-semibold text-foreground whitespace-nowrap">
                      {formatMoney(c.montoCuota, moneda)}
                    </td>

                    <td className="py-2.5 px-3 text-right money-value whitespace-nowrap">
                      <span className="font-semibold text-pastel-amber-fg">
                        {formatMoney(c.saldoPendiente ?? 0, moneda)}
                      </span>
                      <div className="text-[10px] text-muted-foreground">
                        {c.pendientes} pend.
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-right money-value text-muted-foreground text-xs whitespace-nowrap">
                      {formatMoney(c.montoTotal, moneda)}
                    </td>

                    <td
                      className="py-2.5 px-3 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleDesplegar(c.padreId)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition cursor-pointer"
                          title={abierta ? 'Ocultar cronograma' : 'Ver cronograma de cuotas'}
                          aria-label="Ver cronograma"
                        >
                          {abierta ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          disabled={eliminando}
                          onClick={() => onEliminarCompraCompleta(c)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-pastel-rose-bg/70 transition cursor-pointer disabled:opacity-50"
                          title="Eliminar compra completa (todas las cuotas)"
                          aria-label="Eliminar compra completa"
                        >
                          {eliminando ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>

                  {abierta && Array.isArray(c.cuotas) && (
                    <tr className="bg-surface-subtle/60">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                          Cronograma de cuotas ({c.cuotas.length})
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {c.cuotas.map((q: any) => {
                            const tone =
                              q.estado === 'PAGADO'
                                ? 'mint'
                                : q.estado === 'ADELANTADO'
                                  ? 'indigo'
                                  : 'amber';
                            return (
                              <StatusBadge key={q.id} tone={tone} size="xs" className="money-value capitalize">
                                #{q.cuotaActual} · {formatPeriodoLabel(q.periodoPago)} · {formatMoney(q.monto, moneda)}
                              </StatusBadge>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </TableShell>
  );
}
