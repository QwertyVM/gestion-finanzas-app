'use client';

import React, { useMemo, useState } from 'react';
import { formatPeriodoLabel } from '@/lib/utils';
import { Receipt } from 'lucide-react';
import { TableShell } from '@/components/common/TableShell';
import { EmptyState } from '@/components/common/EmptyState';
import { GastoMesCardMobile } from './GastoMesCardMobile';
import { GastosMesMobileSummary } from './GastosMesTableFooter';
import {
  GastosMesDesktopTable,
  type GastoSortField,
  type SortOrder,
} from './GastosMesDesktopTable';

interface GastosMesTablaProps {
  gastos: any[];
  selectedGastoIds: string[];
  moneda: string;
  periodo: string;
  busqueda: string;
  onSelectRow: (gasto: any) => void;
  onToggleSelectGasto: (id: string, monto: number) => void;
  onCambiarEstadoItem: (id: string, nuevoEstado: string) => void;
  onClickTrash: (gasto: any) => void;
}

export function GastosMesTabla({
  gastos,
  selectedGastoIds,
  moneda,
  periodo,
  busqueda,
  onSelectRow,
  onToggleSelectGasto,
  onCambiarEstadoItem,
  onClickTrash,
}: GastosMesTablaProps) {
  const [sortField, setSortField] = useState<GastoSortField>('fecha');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const handleSort = (field: GastoSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortOrder(field === 'fecha' ? 'desc' : 'asc');
    }
  };

  const sortedGastos = useMemo(() => {
    if (sortField === 'fecha' && sortOrder === 'desc') return gastos;
    return [...gastos].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === 'fecha') {
        valA = new Date(a.fechaGasto || a.fechaRegistro).getTime();
        valB = new Date(b.fechaGasto || b.fechaRegistro).getTime();
      } else if (sortField === 'monto') {
        valA = a.monto || 0;
        valB = b.monto || 0;
      } else if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = (valB || '').toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [gastos, sortField, sortOrder]);

  const totalMonto = useMemo(
    () => gastos.reduce((sum, g) => sum + (g.monto || 0), 0),
    [gastos]
  );

  const totalMontoUSD = useMemo(
    () =>
      gastos
        .filter((g) => g.monedaOriginal === 'USD')
        .reduce(
          (sum, g) =>
            sum + (g.montoOriginal != null ? g.montoOriginal : (g.monto || 0) / (g.tipoCambio || 4.0)),
          0
        ),
    [gastos]
  );

  const stats = useMemo(() => {
    const total = gastos.length;
    const pagados = gastos.filter((g) => g.estado === 'PAGADO').length;
    const adelantados = gastos.filter((g) => g.estado === 'ADELANTADO').length;
    return { total, pagados, adelantados, pendientes: total - pagados - adelantados };
  }, [gastos]);

  if (gastos.length === 0) {
    return (
      <EmptyState
        icon={<Receipt className="w-5 h-5" />}
        title="Sin gastos registrados"
        description={
          busqueda.trim()
            ? `No se encontraron gastos que coincidan con "${busqueda}".`
            : `No hay gastos registrados para ${formatPeriodoLabel(periodo)}.`
        }
      />
    );
  }

  return (
    <TableShell>
      <div className="md:hidden divide-y divide-border/50">
        {sortedGastos.map((gasto) => (
          <GastoMesCardMobile
            key={`m-${gasto.id}`}
            gasto={gasto}
            isSelected={selectedGastoIds.includes(gasto.id)}
            moneda={moneda}
            onSelectRow={onSelectRow}
            onToggleSelectGasto={onToggleSelectGasto}
            onCambiarEstadoItem={onCambiarEstadoItem}
            onClickTrash={onClickTrash}
          />
        ))}
        <GastosMesMobileSummary stats={stats} totalMonto={totalMonto} moneda={moneda} />
      </div>

      <GastosMesDesktopTable
        sortedGastos={sortedGastos}
        selectedGastoIds={selectedGastoIds}
        moneda={moneda}
        stats={stats}
        totalMonto={totalMonto}
        totalMontoUSD={totalMontoUSD}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        onSelectRow={onSelectRow}
        onToggleSelectGasto={onToggleSelectGasto}
        onCambiarEstadoItem={onCambiarEstadoItem}
        onClickTrash={onClickTrash}
      />
    </TableShell>
  );
}
