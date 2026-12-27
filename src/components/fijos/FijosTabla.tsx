'use client';

import React, { useMemo, useState } from 'react';
import { Layers, Search } from 'lucide-react';
import { TableShell } from '@/components/common/TableShell';
import { EmptyState } from '@/components/common/EmptyState';
import { FijoCardMobile } from './FijoCardMobile';
import { FijosMobileSummary } from './FijosTablaFooter';
import {
  FijosDesktopTable,
  type FijoSortField,
  type SortOrder,
} from './FijosDesktopTable';

interface FijosTablaProps {
  costosFijos: any[];
  tarjetas: any[];
  moneda: string;
  loadingAction: string | null;
  onSelect?: (item: any) => void;
  onCambiarMetodoPago: (costoFijoId: string, nuevoMetodo: string, tarjetaId: string | null) => void;
  onEditarBase: (cf: any) => void;
  onEliminar: (id: string, concepto: string) => void;
}

export function FijosTabla({
  costosFijos,
  tarjetas,
  moneda,
  loadingAction,
  onCambiarMetodoPago,
  onEditarBase,
  onEliminar,
}: FijosTablaProps) {
  const [sortField, setSortField] = useState<FijoSortField>('dia');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [busqueda, setBusqueda] = useState('');

  const handleSort = (field: FijoSortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedFijos = useMemo(() => {
    let list = [...costosFijos];
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase().trim();
      list = list.filter(
        (cf) =>
          (cf.concepto || '').toLowerCase().includes(q) ||
          (cf.categoria || '').toLowerCase().includes(q) ||
          (cf.tag || '').toLowerCase().includes(q)
      );
    }

    return list.sort((a, b) => {
      let comp = 0;
      if (sortField === 'concepto') {
        comp = (a.concepto || '').localeCompare(b.concepto || '');
      } else if (sortField === 'dia') {
        comp = (a.diaVencimiento || 30) - (b.diaVencimiento || 30);
      } else if (sortField === 'monto') {
        comp = (a.monto || 0) - (b.monto || 0);
      }
      return sortOrder === 'asc' ? comp : -comp;
    });
  }, [costosFijos, busqueda, sortField, sortOrder]);

  const totalMonto = useMemo(
    () => costosFijos.reduce((sum, cf) => sum + (cf.monto || 0), 0),
    [costosFijos]
  );

  const totalMontoUSD = useMemo(
    () =>
      costosFijos
        .filter((cf) => cf.monedaOriginal === 'USD')
        .reduce(
          (sum, cf) => sum + (cf.montoOriginal ?? (cf.monto || 0) / (cf.tipoCambio || 4.0)),
          0
        ),
    [costosFijos]
  );

  if (costosFijos.length === 0) {
    return (
      <EmptyState
        icon={<Layers className="w-5 h-5" />}
        tone="sky"
        title="Sin costos fijos en la plantilla"
        description="Registra los gastos recurrentes (alquiler, streaming, servicios) que se proyectarán automáticamente cada mes."
      />
    );
  }

  return (
    <TableShell
      header={
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por concepto o categoría..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-background border border-border/70 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>
          <div className="text-[11px] text-muted-foreground font-medium">
            Mostrando {sortedFijos.length} de {costosFijos.length} fijos
          </div>
        </div>
      }
    >
      <div className="md:hidden divide-y divide-border/50">
        {sortedFijos.map((cf) => (
          <FijoCardMobile
            key={`m-fijo-${cf.id}`}
            cf={cf}
            tarjetas={tarjetas}
            moneda={moneda}
            isLoading={loadingAction === `fijo-${cf.id}`}
            onSelect={() => onEditarBase(cf)}
            onCambiarMetodoPago={onCambiarMetodoPago}
            onEditarBase={onEditarBase}
            onEliminar={onEliminar}
          />
        ))}
        <FijosMobileSummary
          totalCount={costosFijos.length}
          totalMonto={totalMonto}
          totalMontoUSD={totalMontoUSD}
          moneda={moneda}
        />
      </div>

      <FijosDesktopTable
        sortedFijos={sortedFijos}
        totalCount={costosFijos.length}
        totalMonto={totalMonto}
        totalMontoUSD={totalMontoUSD}
        tarjetas={tarjetas}
        moneda={moneda}
        loadingAction={loadingAction}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        onCambiarMetodoPago={onCambiarMetodoPago}
        onEditarBase={onEditarBase}
        onEliminar={onEliminar}
      />
    </TableShell>
  );
}
