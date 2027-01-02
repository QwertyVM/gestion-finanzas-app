'use client';

import React, { useMemo, useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { Landmark } from 'lucide-react';
import { TableShell } from '@/components/common/TableShell';
import { EmptyState } from '@/components/common/EmptyState';
import { PrestamoCardMobile } from './PrestamoCardMobile';
import {
  PrestamosDesktopTable,
  type PrestamoSortField,
  type SortOrder,
} from './PrestamosDesktopTable';

interface PrestamosTablaProps {
  prestamos: any[];
  moneda: string;
  loadingAction: string | null;
  onSelect?: (item: any) => void;
  onEditarBase: (prestamo: any) => void;
  onEliminar: (id: string, concepto: string) => void;
}

export function PrestamosTabla({
  prestamos,
  moneda,
  loadingAction,
  onEditarBase,
  onEliminar,
}: PrestamosTablaProps) {
  const [sortField, setSortField] = useState<PrestamoSortField>('saldo');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const handleSort = (field: PrestamoSortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder(field === 'concepto' ? 'asc' : 'desc');
    }
  };

  const sortedPrestamos = useMemo(() => {
    return [...prestamos].sort((a, b) => {
      let comp = 0;
      if (sortField === 'concepto') {
        comp = (a.concepto || '').localeCompare(b.concepto || '');
      } else if (sortField === 'cuota') {
        comp = (a.montoCuota || 0) - (b.montoCuota || 0);
      } else if (sortField === 'saldo') {
        comp = (a.saldoPendiente ?? a.montoTotal ?? 0) - (b.saldoPendiente ?? b.montoTotal ?? 0);
      }
      return sortOrder === 'asc' ? comp : -comp;
    });
  }, [prestamos, sortField, sortOrder]);

  const totalCuotasMes = useMemo(
    () => prestamos.reduce((sum, p) => sum + (p.montoCuota || 0), 0),
    [prestamos]
  );

  const totalSaldoPendiente = useMemo(
    () => prestamos.reduce((sum, p) => sum + (p.saldoPendiente ?? 0), 0),
    [prestamos]
  );

  const totalCuotasUSD = useMemo(
    () =>
      prestamos.reduce(
        (sum, p) =>
          p.monedaOriginal === 'USD'
            ? sum +
              (p.montoOriginal != null ? p.montoOriginal : (p.montoCuota || 0) / (p.tipoCambio || 4.0))
            : sum,
        0
      ),
    [prestamos]
  );

  if (prestamos.length === 0) {
    return (
      <EmptyState
        icon={<Landmark className="w-5 h-5" />}
        tone="lavender"
        title="Sin préstamos o créditos activos"
        description="Registra tus préstamos bancarios o créditos para monitorear el saldo restante y las cuotas mensuales."
      />
    );
  }

  return (
    <TableShell>
      <div className="md:hidden divide-y divide-border/50">
        {sortedPrestamos.map((p) => (
          <PrestamoCardMobile
            key={`m-p-${p.id}`}
            p={p}
            moneda={moneda}
            isLoading={
              loadingAction === `cuota-${p.cuotaId}` ||
              loadingAction === `del-pres-${p.id}`
            }
            onSelect={() => onEditarBase(p)}
            onEditarBase={onEditarBase}
            onEliminar={onEliminar}
          />
        ))}

        <div className="p-3.5 bg-surface-subtle/70 border-t border-border/70 flex items-center justify-between text-xs">
          <span className="text-[11px] text-muted-foreground">
            {prestamos.length} {prestamos.length === 1 ? 'crédito' : 'créditos'}
          </span>
          <div className="text-right">
            <span className="money-value font-bold text-xs text-foreground block">
              {formatMoney(totalCuotasMes, moneda)} / mes
            </span>
            <span className="text-[10px] text-muted-foreground money-value block">
              Saldo: {formatMoney(totalSaldoPendiente, moneda)}
            </span>
          </div>
        </div>
      </div>

      <PrestamosDesktopTable
        sortedPrestamos={sortedPrestamos}
        totalCount={prestamos.length}
        totalCuotasMes={totalCuotasMes}
        totalCuotasUSD={totalCuotasUSD}
        totalSaldoPendiente={totalSaldoPendiente}
        moneda={moneda}
        loadingAction={loadingAction}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        onEditarBase={onEditarBase}
        onEliminar={onEliminar}
      />
    </TableShell>
  );
}
