'use client';

import React, { useMemo, useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { TableShell } from '@/components/common/TableShell';
import { GastoSiguienteCardMobile } from './GastoSiguienteCardMobile';
import { GastosSiguienteFilaDesktop } from './GastosSiguienteFilaDesktop';

interface GastosSiguienteMesTablaProps {
  tarjetas: any[];
  moneda: string;
  onSelectRow: (gasto: any, tarjeta: any) => void;
  onClickTrash: (gasto: any) => void;
}

export function GastosSiguienteMesTabla({
  tarjetas,
  moneda,
  onSelectRow,
  onClickTrash,
}: GastosSiguienteMesTablaProps) {
  const [colapsado, setColapsado] = useState(false);
  const [confirmandoGastoId, setConfirmandoGastoId] = useState<string | null>(null);

  const gastosSiguienteOrdenados = useMemo(
    () =>
      tarjetas
        .flatMap((t) =>
          (t.gastosSiguientePeriodo || []).map((g: any) => ({ gasto: g, tarjeta: t }))
        )
        .sort((a, b) => {
          const gastoA = new Date(a.gasto.fechaGasto || a.gasto.fechaRegistro).getTime();
          const gastoB = new Date(b.gasto.fechaGasto || b.gasto.fechaRegistro).getTime();
          if (gastoA !== gastoB) return gastoB - gastoA;
          const regA = a.gasto.fechaRegistro ? new Date(a.gasto.fechaRegistro).getTime() : 0;
          const regB = b.gasto.fechaRegistro ? new Date(b.gasto.fechaRegistro).getTime() : 0;
          return regB - regA;
        }),
    [tarjetas]
  );

  const tieneGastos = gastosSiguienteOrdenados.length > 0;
  const totalSiguienteAcumulado = tarjetas.reduce(
    (acc, t) => acc + (t.totalSiguientePeriodo || 0),
    0
  );

  return (
    <SurfaceCard padding="md" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start justify-between sm:justify-start gap-3 w-full sm:w-auto">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Consumos a pagar el próximo mes
              </h2>
              <span className="money-value text-xs font-bold text-foreground">
                ({formatMoney(totalSiguienteAcumulado, moneda)})
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Compras posteriores al día de corte que se debitarán en la facturación siguiente.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setColapsado(!colapsado)}
            className="sm:hidden p-1.5 rounded-xl border border-border/70 hover:bg-muted text-muted-foreground transition cursor-pointer"
            aria-label={colapsado ? 'Expandir' : 'Colapsar'}
          >
            {colapsado ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 overflow-x-auto no-scrollbar py-0.5 max-w-full">
          <div className="flex items-center gap-2">
            {tarjetas.map((t) => (
              <div
                key={t.id}
                className="px-2.5 py-1.5 rounded-xl bg-surface-subtle border border-border/70 flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0"
              >
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
                <span className="text-muted-foreground font-medium">{t.nombre}:</span>
                <span className="money-value font-bold text-foreground">
                  {formatMoney(t.totalSiguientePeriodo, moneda)}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setColapsado(!colapsado)}
            className="hidden sm:inline-flex btn-secondary px-2.5 py-1.5 shrink-0"
          >
            {colapsado ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Expandir</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Colapsar</span>
              </>
            )}
          </button>
        </div>
      </div>

      {!colapsado && (
        <TableShell className="animate-in fade-in duration-150">
          {tieneGastos ? (
            <>
              <div className="md:hidden divide-y divide-border/50">
                {gastosSiguienteOrdenados.map(({ gasto: g, tarjeta: t }) => (
                  <GastoSiguienteCardMobile
                    key={`m-sig-${g.id}`}
                    gasto={g}
                    tarjeta={t}
                    moneda={moneda}
                    onSelectRow={onSelectRow}
                    onClickTrash={onClickTrash}
                  />
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-surface-subtle/80 text-muted-foreground text-xs font-semibold border-b border-border/70">
                    <tr>
                      <th scope="col" className="py-3 px-3.5 font-semibold">Tarjeta</th>
                      <th scope="col" className="py-3 px-3.5 font-semibold">Concepto</th>
                      <th scope="col" className="py-3 px-3.5 font-semibold">Categoría</th>
                      <th scope="col" className="py-3 px-3.5 text-center font-semibold">Fecha compra</th>
                      <th scope="col" className="py-3 px-3.5 text-center font-semibold">Cuota</th>
                      <th scope="col" className="py-3 px-3.5 text-right font-semibold">Soles (S/)</th>
                      <th scope="col" className="py-3 px-3.5 text-right font-semibold">Dólares ($)</th>
                      <th scope="col" className="py-3 px-3.5 text-center font-semibold">
                        <span className="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/45">
                    {gastosSiguienteOrdenados.map(({ gasto: g, tarjeta: t }) => (
                      <GastosSiguienteFilaDesktop
                        key={g.id}
                        gasto={g}
                        tarjeta={t}
                        moneda={moneda}
                        isConfirming={confirmandoGastoId === g.id}
                        onSelectRow={onSelectRow}
                        onRequestDelete={setConfirmandoGastoId}
                        onConfirmDelete={onClickTrash}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No hay compras facturadas para el mes siguiente.
            </div>
          )}
        </TableShell>
      )}
    </SurfaceCard>
  );
}
