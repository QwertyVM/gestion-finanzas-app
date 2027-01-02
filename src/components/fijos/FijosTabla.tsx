'use client';

import React, { useMemo, useState } from 'react';
import { Layers, Search, X } from 'lucide-react';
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
  filtroMetodo?: string;
  onResetFiltroMetodo?: () => void;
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
  filtroMetodo = 'TODOS',
  onResetFiltroMetodo,
  onCambiarMetodoPago,
  onEditarBase,
  onEliminar,
}: FijosTablaProps) {
  const [sortField, setSortField] = useState<FijoSortField>('monto');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [busqueda, setBusqueda] = useState('');

  const handleSort = (field: FijoSortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder(field === 'monto' ? 'desc' : 'asc');
    }
  };

  const sortedFijos = useMemo(() => {
    let list = [...costosFijos];

    if (filtroMetodo !== 'TODOS') {
      list = list.filter((cf) => {
        if (filtroMetodo.startsWith('TARJETA:')) {
          const tId = filtroMetodo.replace('TARJETA:', '');
          return cf.metodoPago === 'TARJETA_CREDITO' && (cf.tarjetaId || 'SIN_TARJETA') === tId;
        }
        return cf.metodoPago === filtroMetodo;
      });
    }

    if (busqueda.trim()) {
      const q = busqueda.toLowerCase().trim();
      list = list.filter(
        (cf) =>
          (cf.concepto || '').toLowerCase().includes(q) ||
          (cf.categoria || '').toLowerCase().includes(q) ||
          (cf.tag || '').toLowerCase().includes(q) ||
          (cf.tarjetaNombre || '').toLowerCase().includes(q)
      );
    }

    return list.sort((a, b) => {
      const comp =
        sortField === 'concepto'
          ? (a.concepto || '').localeCompare(b.concepto || '')
          : (a.monto || 0) - (b.monto || 0);
      return sortOrder === 'asc' ? comp : -comp;
    });
  }, [costosFijos, filtroMetodo, busqueda, sortField, sortOrder]);

  const totalMonto = useMemo(
    () => sortedFijos.reduce((sum, cf) => sum + (cf.monto || 0), 0),
    [sortedFijos]
  );

  const totalMontoUSD = useMemo(
    () =>
      sortedFijos
        .filter((cf) => cf.monedaOriginal === 'USD')
        .reduce(
          (sum, cf) => sum + (cf.montoOriginal ?? (cf.monto || 0) / (cf.tipoCambio || 4.0)),
          0
        ),
    [sortedFijos]
  );

  if (costosFijos.length === 0) {
    return (
      <EmptyState
        icon={<Layers className="w-5 h-5" />}
        tone="sky"
        title="Sin costos fijos en la plantilla"
        description="Registra tus gastos recurrentes (alquiler, servicios, suscripciones) para proyectarlos automáticamente cada mes."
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
              placeholder="Buscar concepto, categoría o tarjeta..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-background border border-border/70 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring/40"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-medium">
            <span>
              Mostrando {sortedFijos.length} de {costosFijos.length}
            </span>
            {filtroMetodo !== 'TODOS' && onResetFiltroMetodo && (
              <button
                type="button"
                onClick={onResetFiltroMetodo}
                className="text-primary font-semibold hover:underline cursor-pointer"
              >
                Quitar filtro
              </button>
            )}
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
          totalCount={sortedFijos.length}
          totalMonto={totalMonto}
          totalMontoUSD={totalMontoUSD}
          moneda={moneda}
        />
      </div>

      <FijosDesktopTable
        sortedFijos={sortedFijos}
        totalCount={sortedFijos.length}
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
