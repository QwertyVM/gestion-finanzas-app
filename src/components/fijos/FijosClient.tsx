'use client';

import React from 'react';
import { TableSkeleton } from '@/components/common/Skeleton';
import { Plus, Landmark, Layers, LayoutGrid } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SegmentedTabs, type SegmentedTabItem } from '@/components/common/SegmentedTabs';
import { useFijosManager } from './hooks/useFijosManager';
import { FijosHeroMetrics } from './FijosHeroMetrics';
import { FijosDistribucionMetodos } from './FijosDistribucionMetodos';
import { FijosTabla } from './FijosTabla';
import { FijosPrestamosSection } from './FijosPrestamosSection';
import { FijosModals } from './FijosModals';

type FijosVista = 'TODOS' | 'FIJOS' | 'PRESTAMOS';

export function FijosClient() {
  const m = useFijosManager();

  if (m.loading && m.costosFijos.length === 0 && m.prestamos.length === 0) {
    return <TableSkeleton rows={8} />;
  }

  const tabs: SegmentedTabItem<FijosVista>[] = [
    {
      id: 'TODOS',
      label: 'Vista General',
      icon: <LayoutGrid className="w-3.5 h-3.5" />,
    },
    {
      id: 'FIJOS',
      label: 'Costos Fijos',
      icon: <Layers className="w-3.5 h-3.5" />,
      badge: (
        <span className="px-1.5 py-px rounded-full text-[10px] bg-pastel-sky-bg text-pastel-sky-fg font-semibold border border-pastel-sky-border">
          {m.costosFijos.length}
        </span>
      ),
    },
    {
      id: 'PRESTAMOS',
      label: 'Préstamos',
      icon: <Landmark className="w-3.5 h-3.5" />,
      badge: (
        <span className="px-1.5 py-px rounded-full text-[10px] bg-pastel-lavender-bg text-pastel-lavender-fg font-semibold border border-pastel-lavender-border">
          {m.prestamos.length}
        </span>
      ),
    },
  ];

  const mostrarFijos = m.vistaActiva === 'TODOS' || m.vistaActiva === 'FIJOS';
  const mostrarPrestamos = m.vistaActiva === 'TODOS' || m.vistaActiva === 'PRESTAMOS';

  return (
    <div className="space-y-6 pb-8">
      <div className="space-y-4">
        <PageHeader
          title="Fijos y Préstamos"
          badge={
            <StatusBadge tone="indigo" size="sm">
              Plantilla Base Recurrente
            </StatusBadge>
          }
          description="Administra tus compromisos mensuales fijos y créditos bancarios. Los cambios aquí aplican a meses futuros sin alterar tu historial."
          actions={
            <>
              <button
                type="button"
                onClick={() => m.setModalPrestamoOpen(true)}
                className="btn-secondary px-3.5 py-2"
              >
                <Landmark className="w-3.5 h-3.5 text-pastel-lavender-fg shrink-0" />
                <span>Nuevo Préstamo</span>
              </button>

              <button
                type="button"
                onClick={() => m.setModalFijoOpen(true)}
                className="btn-primary px-3.5 py-2"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Nuevo Costo Fijo</span>
              </button>
            </>
          }
        />

        <FijosHeroMetrics
          resumenBase={m.resumenBase}
          moneda={m.moneda}
          vistaActiva={m.vistaActiva}
          onSelectVista={m.setVistaActiva}
        />

        <SegmentedTabs items={tabs} value={m.vistaActiva} onChange={m.setVistaActiva} />
      </div>

      {mostrarFijos && (
        <div className="space-y-3.5">
          <div>
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              Costos Fijos Mensuales
            </h2>
            <p className="text-xs text-muted-foreground">
              Suscripciones, vivienda y servicios básicos con cargo recurrente mensual.
            </p>
          </div>

          <FijosDistribucionMetodos
            metodos={m.resumenBase?.fijosPorMetodo || []}
            totalFijos={m.resumenBase?.fijosTotal ?? 0}
            conteoTotal={m.resumenBase?.fijosConteo ?? m.costosFijos.length}
            filtroMetodo={m.filtroMetodoFijo}
            onSelectMetodo={m.setFiltroMetodoFijo}
            moneda={m.moneda}
          />

          <FijosTabla
            costosFijos={m.costosFijos}
            tarjetas={m.tarjetas}
            moneda={m.moneda}
            loadingAction={m.loadingAction}
            filtroMetodo={m.filtroMetodoFijo}
            onResetFiltroMetodo={() => m.setFiltroMetodoFijo('TODOS')}
            onSelect={m.setDetalleItem}
            onCambiarMetodoPago={m.handleCambiarMetodoPagoFijo}
            onEditarBase={(cf) => m.setEditandoCostoFijo(cf)}
            onEliminar={m.handleEliminarCostoFijo}
          />
        </div>
      )}

      {mostrarPrestamos && (
        <div className={mostrarFijos ? 'pt-2 border-t border-border/60' : ''}>
          <FijosPrestamosSection
            prestamos={m.prestamos}
            moneda={m.moneda}
            loadingAction={m.loadingAction}
            onEditarBase={(p) => m.setEditandoPrestamo(p)}
            onEliminar={m.handleEliminarPrestamo}
          />
        </div>
      )}

      <FijosModals
        modalFijoOpen={m.modalFijoOpen}
        onCloseModalFijo={() => m.setModalFijoOpen(false)}
        modalPrestamoOpen={m.modalPrestamoOpen}
        onCloseModalPrestamo={() => m.setModalPrestamoOpen(false)}
        editandoCostoFijo={m.editandoCostoFijo}
        onCloseEditandoFijo={() => m.setEditandoCostoFijo(null)}
        editandoPrestamo={m.editandoPrestamo}
        onCloseEditandoPrestamo={() => m.setEditandoPrestamo(null)}
        detalleItem={m.detalleItem}
        onCloseDetalle={() => m.setDetalleItem(null)}
        periodo={m.periodo}
        configTc={m.configTc}
        moneda={m.moneda}
        tarjetas={m.tarjetas}
        confirmarEliminar={m.confirmarEliminar}
        onCloseConfirmarEliminar={() =>
          m.setConfirmarEliminar({ open: false, tipo: 'FIJO', id: '', concepto: '' })
        }
        onEjecutarEliminar={m.ejecutarEliminarConfirmado}
        loadingEliminar={Boolean(m.loadingAction && m.loadingAction.startsWith('del-'))}
        onSuccess={m.refresh}
        onGuardarMontoModal={m.handleGuardarMontoModal}
        onCambiarMetodoPagoModal={m.handleCambiarMetodoPagoModal}
      />
    </div>
  );
}
