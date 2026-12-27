'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatMoney } from '@/lib/utils';
import { TableShell } from '@/components/common/TableShell';
import { StatusBadge } from '@/components/common/StatusBadge';
import { IngresoCardMobile, type IngresoItem } from './IngresoCardMobile';
import { IngresoFilaDesktop } from './IngresoFilaDesktop';

interface IngresosMesTablaProps {
  ingresos: IngresoItem[];
  totalIngresos: number;
  moneda: string;
  openRecordModal: (tipo: 'INGRESO') => void;
  onToggleRecibido: (ingreso: IngresoItem) => void;
  onEliminarIngreso: (id: string) => void;
  onEditarSueldo?: (montoActual: number) => void;
  onEditarIngreso?: (ingreso: IngresoItem) => void;
}

export function IngresosMesTabla({
  ingresos,
  totalIngresos,
  moneda,
  onToggleRecibido,
  onEliminarIngreso,
  onEditarSueldo,
  onEditarIngreso,
}: IngresosMesTablaProps) {
  const esMultiple = ingresos.length > 1;

  const totalGastosAsignados = ingresos.reduce((s, i) => s + (i.totalGastosAsignados || 0), 0);
  const totalRestoLibre = ingresos.reduce(
    (s, i) =>
      s + (i.disponible != null ? i.disponible : i.monto - (i.totalGastosAsignados || 0)),
    0
  );
  const esDeficitConsolidado = totalRestoLibre < 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Ingresos del Mes
          </h2>
          <StatusBadge tone="neutral" size="xs" className="money-value">
            {ingresos.length} {ingresos.length === 1 ? 'fuente' : 'fuentes'}
          </StatusBadge>
          {esMultiple && (
            <StatusBadge tone="amber" size="xs">
              Asignación activa
            </StatusBadge>
          )}
        </div>

        {esMultiple && (
          <div className="self-start sm:self-auto">
            <Link
              href="/presupuesto-operativo"
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border hover:opacity-90 px-3 py-1.5 rounded-xl shadow-2xs transition active:scale-95"
            >
              <span>Planificar para vivir</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>

      <TableShell>
        {ingresos.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            No tienes ingresos registrados para este periodo.
          </div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-border/50">
              {ingresos.map((ing) => (
                <IngresoCardMobile
                  key={`m-${ing.id}`}
                  ingreso={ing}
                  moneda={moneda}
                  onToggleRecibido={onToggleRecibido}
                  onEliminarIngreso={onEliminarIngreso}
                  onEditarSueldo={onEditarSueldo}
                  onEditarIngreso={onEditarIngreso}
                />
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-surface-subtle/70 text-muted-foreground text-[11px] font-semibold border-b border-border/70 uppercase tracking-wider">
                  <tr>
                    <th scope="col" className="py-2.5 px-3 font-semibold text-muted-foreground">
                      Concepto
                    </th>
                    <th scope="col" className="py-2.5 px-3 font-semibold text-muted-foreground">
                      Tipo / Origen
                    </th>
                    <th scope="col" className="py-2.5 px-3 text-center font-semibold text-muted-foreground">
                      Fecha
                    </th>
                    <th scope="col" className="py-2.5 px-3 text-center font-semibold text-muted-foreground">
                      Estado
                    </th>
                    <th scope="col" className="py-2.5 px-3 text-right font-semibold text-muted-foreground">
                      Monto
                    </th>
                    {esMultiple && (
                      <th
                        scope="col"
                        className="py-2.5 px-3 font-semibold text-muted-foreground min-w-[190px]"
                      >
                        Asignación &amp; Liquidez
                      </th>
                    )}
                    <th scope="col" className="py-2.5 px-3 text-right font-semibold text-muted-foreground">
                      Acción
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {ingresos.map((ing) => (
                    <IngresoFilaDesktop
                      key={ing.id}
                      ing={ing}
                      moneda={moneda}
                      mostrarDesgloseAsignado={esMultiple}
                      onToggleRecibido={onToggleRecibido}
                      onEliminarIngreso={onEliminarIngreso}
                      onEditarSueldo={onEditarSueldo}
                      onEditarIngreso={onEditarIngreso}
                    />
                  ))}
                </tbody>
                {esMultiple && (
                  <tfoot className="bg-surface-subtle/70 border-t border-border/70 text-xs font-semibold">
                    <tr>
                      <td colSpan={4} className="py-2.5 px-3 text-muted-foreground text-xs font-medium">
                        Total Consolidado ({ingresos.length} fuentes)
                      </td>
                      <td className="py-2.5 px-3 text-right money-value font-bold text-foreground whitespace-nowrap">
                        {formatMoney(totalIngresos, moneda)}
                      </td>
                      <td className="py-2.5 px-3 min-w-[190px]">
                        <div className="flex items-center justify-between gap-2 text-[11px] money-value">
                          <span className="text-muted-foreground font-medium">
                            Usado:{' '}
                            <strong className="text-foreground">
                              {formatMoney(totalGastosAsignados, moneda)}
                            </strong>
                          </span>
                          <span
                            className={`font-bold ${
                              esDeficitConsolidado ? 'text-pastel-rose-fg' : 'text-pastel-mint-fg'
                            }`}
                          >
                            {esDeficitConsolidado ? 'Déficit' : 'Libre'}:{' '}
                            {formatMoney(totalRestoLibre, moneda)}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3" />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </>
        )}
      </TableShell>
    </div>
  );
}
