'use client';

import React from 'react';
import { formatMoney } from '@/lib/utils';
import { TableShell } from '@/components/common/TableShell';
import { DetalleItemData } from '@/components/modals/ModalDetalleGasto';
import { CuotaTarjetaFila } from './CuotaTarjetaFila';
import { CuotaTarjetaCardMobile } from './CuotaTarjetaCardMobile';

interface CuotasTarjetaTablaProps {
  cuotasTarjeta: any[];
  totalCuotasTarjeta: number;
  moneda: string;
  loadingAction: string | null;
  onSelect: (item: DetalleItemData) => void;
  onToggleEstado: (gastoId: string, nuevoEstado: string) => void;
}

export function CuotasTarjetaTabla({
  cuotasTarjeta,
  totalCuotasTarjeta,
  moneda,
  loadingAction,
  onSelect,
  onToggleEstado,
}: CuotasTarjetaTablaProps) {
  const totalCuotasSoles = React.useMemo(
    () =>
      cuotasTarjeta
        .filter((c) => c.monedaOriginal !== 'USD')
        .reduce((sum, c) => sum + (c.monto || 0), 0),
    [cuotasTarjeta]
  );
  const totalCuotasUSD = React.useMemo(
    () =>
      cuotasTarjeta
        .filter((c) => c.monedaOriginal === 'USD')
        .reduce(
          (sum, c) =>
            sum + (c.montoOriginal != null ? c.montoOriginal : (c.monto || 0) / (c.tipoCambio || 4.0)),
          0
        ),
    [cuotasTarjeta]
  );

  return (
    <TableShell>
      {/* Vista Móvil: Tarjetas táctiles */}
      <div className="md:hidden divide-y divide-border/50">
        {cuotasTarjeta.map((c) => (
          <CuotaTarjetaCardMobile
            key={`m-ct-${c.id}`}
            c={c}
            moneda={moneda}
            isLoading={loadingAction === `gasto-${c.id}`}
            onSelect={onSelect}
            onToggleEstado={onToggleEstado}
          />
        ))}

        {/* Resumen Móvil al pie */}
        <div className="p-3.5 bg-surface-subtle/70 border-t border-border/70 flex items-center justify-between text-xs">
          <span className="text-[11px] text-muted-foreground">
            {cuotasTarjeta.length} {cuotasTarjeta.length === 1 ? 'cuota' : 'cuotas'} este mes
          </span>
          <div className="money-value font-bold text-xs text-foreground">
            {formatMoney(totalCuotasTarjeta, moneda)}
          </div>
        </div>
      </div>

      {/* Vista Desktop: Tabla real */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-surface-subtle/80 text-muted-foreground text-xs font-semibold border-b border-border/70">
            <tr>
              <th scope="col" className="py-2.5 px-3 text-foreground font-semibold">Concepto</th>
              <th scope="col" className="py-2.5 px-3 text-foreground font-semibold">Tarjeta</th>
              <th scope="col" className="py-2.5 px-3 text-foreground font-semibold">Cuota</th>
              <th scope="col" className="py-2.5 px-3 text-right text-foreground font-semibold">Soles (S/)</th>
              <th scope="col" className="py-2.5 px-3 text-right text-foreground font-semibold">Dólares ($)</th>
              <th scope="col" className="py-2.5 px-3 text-center text-foreground font-semibold">Estado</th>
              <th scope="col" className="py-2.5 px-3 text-right text-foreground font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/45">
            {cuotasTarjeta.map((c) => (
              <CuotaTarjetaFila
                key={c.id}
                c={c}
                moneda={moneda}
                isLoading={loadingAction === `gasto-${c.id}`}
                onSelect={onSelect}
                onToggleEstado={onToggleEstado}
              />
            ))}
          </tbody>
          <tfoot className="bg-surface-subtle/70 border-t border-border/70 text-xs">
            <tr>
              <td colSpan={3} className="py-2.5 px-3 text-muted-foreground text-xs">
                Subtotal Compras en Tarjeta en Cuotas ({cuotasTarjeta.length} items)
              </td>
              <td className="py-2.5 px-3 text-right money-value font-bold text-xs sm:text-sm text-foreground whitespace-nowrap">
                {formatMoney(totalCuotasSoles, moneda)}
              </td>
              <td className="py-2.5 px-3 text-right money-value font-bold text-xs sm:text-sm text-foreground whitespace-nowrap">
                {totalCuotasUSD > 0 ? `$${totalCuotasUSD.toFixed(2)}` : '—'}
              </td>
              <td colSpan={2} />
            </tr>
            {totalCuotasUSD > 0 && (
              <tr className="border-t border-border/45 bg-surface-subtle">
                <td colSpan={3} className="py-2 px-3 text-muted-foreground text-[11px] font-medium">
                  <span className="text-foreground font-semibold">Total en Soles</span> (consolidado al tipo de cambio)
                </td>
                <td colSpan={2} className="py-2 px-3 text-right money-value font-bold text-xs sm:text-sm text-foreground whitespace-nowrap">
                  {formatMoney(totalCuotasTarjeta, moneda)}
                </td>
                <td colSpan={2} />
              </tr>
            )}
          </tfoot>
        </table>
      </div>
    </TableShell>
  );
}
