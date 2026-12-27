'use client';

import React from 'react';
import { Pencil, Trash2, Layers, CheckCircle2, CreditCard } from 'lucide-react';
import { formatMoney } from '@/lib/utils';
import { TarjetaCardMobile } from './TarjetaCardMobile';
import { TableShell } from '@/components/common/TableShell';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';

export interface TarjetaTableItem {
  id: string;
  nombre: string;
  banco: string;
  ultimosCuatro?: string | null;
  diaCorte?: number;
  diaPago?: number;
  color: string;
  totalPeriodo?: number;
  totalSiguientePeriodo?: number;
  totalRegistros?: number;
  cantidadGastos?: number;
  cantidadCostosFijos?: number;
}

interface TarjetasTableProps {
  tarjetas: TarjetaTableItem[];
  moneda: string;
  onEdit: (t: TarjetaTableItem) => void;
  onDelete: (id: string, nombre: string) => void;
  deletingId?: string | null;
}

export function TarjetasTable({
  tarjetas,
  moneda,
  onEdit,
  onDelete,
  deletingId,
}: TarjetasTableProps) {
  if (!tarjetas || tarjetas.length === 0) {
    return (
      <EmptyState
        tone="sky"
        icon={<CreditCard className="w-5 h-5" />}
        title="Sin tarjetas registradas"
        description="No tienes tarjetas registradas. Agrega tu primera tarjeta usando el formulario inferior."
      />
    );
  }

  return (
    <TableShell>
      {/* Vista Móvil: Tarjetas táctiles */}
      <div className="md:hidden divide-y divide-border/50">
        {tarjetas.map((t) => (
          <TarjetaCardMobile
            key={`m-t-${t.id}`}
            t={t}
            moneda={moneda}
            onEdit={onEdit}
            onDelete={onDelete}
            deletingId={deletingId}
          />
        ))}
      </div>

      {/* Vista Desktop: Tabla real optimizada */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-surface-subtle/80 text-muted-foreground text-[11px] border-b border-border/70">
            <tr>
              <th scope="col" className="py-2.5 px-3.5 font-semibold">Tarjeta</th>
              <th scope="col" className="py-2.5 px-3 text-center font-semibold">Dígitos</th>
              <th scope="col" className="py-2.5 px-3 text-center font-semibold">Registros Asociados</th>
              <th scope="col" className="py-2.5 px-3 text-right font-semibold">Total Este Mes</th>
              <th scope="col" className="py-2.5 px-3 text-center font-semibold">Estado</th>
              <th scope="col" className="py-2.5 px-3 text-center font-semibold">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {tarjetas.map((t) => {
              const totalRegistros = t.totalRegistros ?? 0;
              const tieneRegistros = totalRegistros > 0;
              const compras = t.cantidadGastos ?? 0;
              const fijos = t.cantidadCostosFijos ?? 0;

              return (
                <tr key={t.id} className="hover:bg-surface-subtle/60 transition">
                  <td className="py-2.5 px-3.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 border border-border shadow-xs"
                        style={{ backgroundColor: t.color || '#6366f1' }}
                      />
                      <div>
                        <div className="font-medium text-foreground">{t.nombre}</div>
                        <div className="text-[11px] text-muted-foreground">{t.banco}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono text-muted-foreground">
                    {t.ultimosCuatro ? `•••• ${t.ultimosCuatro}` : '—'}
                  </td>

                  <td className="py-2.5 px-3 text-center">
                    {tieneRegistros ? (
                      <div
                        className="inline-flex flex-col items-center gap-0.5"
                        title={`${compras} compras/gastos y ${fijos} costos fijos vinculados`}
                      >
                        <StatusBadge tone="sky" size="sm">
                          <Layers className="w-3 h-3" />
                          {totalRegistros} {totalRegistros === 1 ? 'registro' : 'registros'}
                        </StatusBadge>
                        <span className="text-[10px] text-muted-foreground">
                          {compras} compras · {fijos} fijos
                        </span>
                      </div>
                    ) : (
                      <StatusBadge tone="neutral" size="sm">
                        Sin registros
                      </StatusBadge>
                    )}
                  </td>

                  <td className="py-2.5 px-3 text-right">
                    <div className="font-semibold text-foreground money-value">
                      {formatMoney(t.totalPeriodo || 0, moneda)}
                    </div>
                    {(t.totalSiguientePeriodo || 0) > 0 && (
                      <div className="text-[10px] text-muted-foreground money-value">
                        Próx: {formatMoney(t.totalSiguientePeriodo || 0, moneda)}
                      </div>
                    )}
                  </td>

                  <td className="py-2.5 px-3 text-center">
                    <StatusBadge tone="mint" size="sm">
                      <CheckCircle2 className="w-3 h-3" /> Activa
                    </StatusBadge>
                  </td>

                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(t)}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        title="Editar tarjeta"
                        aria-label={`Editar ${t.nombre}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={deletingId === t.id}
                        onClick={() => onDelete(t.id, t.nombre)}
                        className="p-1.5 rounded-lg hover:bg-pastel-rose-bg text-muted-foreground hover:text-pastel-rose-fg transition disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        title={tieneRegistros ? 'Eliminar tarjeta y registros asociados' : 'Eliminar tarjeta'}
                        aria-label={`Eliminar ${t.nombre}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </TableShell>
  );
}
