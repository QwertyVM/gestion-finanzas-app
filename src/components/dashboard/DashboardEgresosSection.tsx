'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { formatMoney } from '@/lib/utils';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { EgresosUnifiedToolbar } from './EgresosUnifiedToolbar';
import { SeccionEgresosTabla } from './SeccionEgresosTabla';
import type { DetalleItemData } from '@/components/modals/ModalDetalleGasto';

interface DashboardEgresosSectionProps {
  todosEgresos: any[];
  totalEgresos: number;
  moneda: string;
  totalesPorClasificacion?: any;
  filtroEgreso: 'TODOS' | 'FIJOS' | 'PRESTAMOS' | 'CUOTAS' | 'VARIABLES';
  onSelectFiltroEgreso: (f: 'TODOS' | 'FIJOS' | 'PRESTAMOS' | 'CUOTAS' | 'VARIABLES') => void;
  filtroEstado: 'PENDIENTE' | 'ADELANTADO' | 'PAGADO' | 'TODOS';
  onSelectFiltroEstado: (f: 'PENDIENTE' | 'ADELANTADO' | 'PAGADO' | 'TODOS') => void;
  filtroFuenteIngreso?: string;
  onSelectFiltroFuenteIngreso?: (f: string) => void;
  ingresosMes?: any[];
  onAsignarIngresoItem?: (item: any, ingresoId: string | null) => Promise<void> | void;
  isAllSelected: boolean;
  onToggleSelectAll: () => void;
  conteoEgresosFiltrados: number;
  totalEgresosFiltrados: number;
  seccionesCompromisos: any[];
  toggleColapsarSeccion: (id: string) => void;
  onAbrirRegistroSeccion: (id: string) => void;
  onAbrirModalRegistroGasto: () => void;
  selectedGastoIds: string[];
  toggleSelectGasto: (id: string, monto: number) => void;
  onSelectItem: (item: DetalleItemData) => void;
  onToggleEstadoItem: (item: DetalleItemData, estado: string) => Promise<void>;
  draggedId: string | null;
  dragOverId: string | null;
  setDraggedId: (id: string | null) => void;
  setDragOverId: (id: string | null) => void;
  handleDrop: (targetId: string, e: React.DragEvent) => Promise<void>;
  mostrarDistribucionCategorias?: boolean;
  busquedaTexto?: string;
  onBuscarTexto?: (t: string) => void;
  onToggleColapsarTodas?: (colapsar: boolean) => void;
  estanTodasColapsadas?: boolean;
}

export function DashboardEgresosSection({
  todosEgresos,
  totalEgresos,
  moneda,
  totalesPorClasificacion,
  filtroEgreso,
  onSelectFiltroEgreso,
  filtroEstado,
  onSelectFiltroEstado,
  filtroFuenteIngreso = 'TODOS',
  onSelectFiltroFuenteIngreso,
  ingresosMes = [],
  onAsignarIngresoItem,
  isAllSelected,
  onToggleSelectAll,
  conteoEgresosFiltrados,
  totalEgresosFiltrados,
  seccionesCompromisos,
  toggleColapsarSeccion,
  onAbrirRegistroSeccion,
  selectedGastoIds,
  toggleSelectGasto,
  onSelectItem,
  onToggleEstadoItem,
  draggedId,
  dragOverId,
  setDraggedId,
  setDragOverId,
  handleDrop,
  mostrarDistribucionCategorias = true,
  busquedaTexto,
  onBuscarTexto,
  onToggleColapsarTodas,
  estanTodasColapsadas,
}: DashboardEgresosSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Egresos &amp; Compromisos
            </h2>
            <StatusBadge tone="neutral" size="xs" className="money-value">
              {todosEgresos.length} compromisos · {formatMoney(totalEgresos, moneda)}
            </StatusBadge>
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Costos fijos, préstamos, tarjetas y gastos variables
          </p>
        </div>
      </div>

      <EgresosUnifiedToolbar
        totales={totalesPorClasificacion}
        filtroEgreso={filtroEgreso}
        onSelectFiltroEgreso={onSelectFiltroEgreso}
        filtroEstado={filtroEstado}
        onSelectFiltroEstado={onSelectFiltroEstado}
        filtroFuenteIngreso={filtroFuenteIngreso}
        onSelectFiltroFuenteIngreso={onSelectFiltroFuenteIngreso}
        ingresosMes={ingresosMes}
        conteoPendiente={todosEgresos.filter((g) => g.estado === 'PENDIENTE').length}
        conteoAdelantado={todosEgresos.filter((g) => g.estado === 'ADELANTADO').length}
        conteoPagado={todosEgresos.filter((g) => g.estado === 'PAGADO').length}
        conteoTotal={todosEgresos.length}
        isAllSelected={isAllSelected}
        onToggleSelectAll={onToggleSelectAll}
        hasItems={conteoEgresosFiltrados > 0}
        moneda={moneda}
        mostrarDistribucionCategorias={mostrarDistribucionCategorias}
        busquedaTexto={busquedaTexto}
        onBuscarTexto={onBuscarTexto}
        onToggleColapsarTodas={onToggleColapsarTodas}
        estanTodasColapsadas={estanTodasColapsadas}
      />

      {conteoEgresosFiltrados === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-5 h-5" />}
          tone="mint"
          title={
            filtroEstado === 'PENDIENTE'
              ? 'No hay compromisos pendientes para este mes'
              : 'Sin coincidencias para los filtros actuales'
          }
          description="Cambia el filtro de estado o limpia la búsqueda para revisar otros registros."
        />
      ) : (
        <div className="space-y-4">
          {seccionesCompromisos.map((sec) => (
            <SeccionEgresosTabla
              key={sec.id}
              seccion={sec}
              estaColapsada={sec.colapsada}
              onToggleColapsar={() => toggleColapsarSeccion(sec.id)}
              onAgregarItem={() => onAbrirRegistroSeccion(sec.id)}
              selectedGastoIds={selectedGastoIds}
              onToggleSelectGasto={toggleSelectGasto}
              onSelectItem={onSelectItem}
              onToggleEstadoItem={onToggleEstadoItem}
              ingresosMes={ingresosMes}
              onAsignarIngreso={onAsignarIngresoItem}
              moneda={moneda}
              draggedId={draggedId}
              dragOverId={dragOverId}
              busquedaTexto={busquedaTexto}
              onDragStart={(id, e) => {
                e.dataTransfer.setData('text/plain', id);
                e.dataTransfer.effectAllowed = 'move';
                setDraggedId(id);
              }}
              onDragOver={(id, e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverId !== id) setDragOverId(id);
              }}
              onDragLeave={(id) => {
                if (dragOverId === id) setDragOverId(null);
              }}
              onDragEnd={() => {
                setDraggedId(null);
                setDragOverId(null);
              }}
              onDrop={handleDrop}
            />
          ))}

          <SurfaceCard
            padding="sm"
            className="flex items-center justify-between gap-2 text-xs font-medium"
          >
            <div className="text-muted-foreground">
              Total Compromisos Filtrados ({conteoEgresosFiltrados} items en{' '}
              {seccionesCompromisos.length} secciones)
            </div>
            <div className="money-value font-bold text-sm text-foreground">
              {formatMoney(totalEgresosFiltrados, moneda)}
            </div>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
