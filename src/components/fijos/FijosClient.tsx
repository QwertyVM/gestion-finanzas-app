'use client';

import React from 'react';
import { TableSkeleton } from '@/components/common/Skeleton';
import { Plus, Landmark, Calendar, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useFijosManager } from './hooks/useFijosManager';
import { FijosTabla } from './FijosTabla';
import { FijosPrestamosSection } from './FijosPrestamosSection';
import { FijosModals } from './FijosModals';
import { FijosHeroMetrics } from './FijosHeroMetrics';

export function FijosClient() {
  const {
    periodo,
    resumen,
    loading,
    refresh,
    detalleItem,
    setDetalleItem,
    loadingAction,
    modalFijoOpen,
    setModalFijoOpen,
    modalPrestamoOpen,
    setModalPrestamoOpen,
    editandoCostoFijo,
    setEditandoCostoFijo,
    editandoPrestamo,
    setEditandoPrestamo,
    configTc,
    moneda,
    costosFijos,
    prestamos,
    tarjetas,
    handleCambiarMetodoPagoFijo,
    handleEliminarCostoFijo,
    handleEliminarPrestamo,
    confirmarEliminar,
    setConfirmarEliminar,
    ejecutarEliminarConfirmado,
    handleGuardarMontoModal,
    handleCambiarMetodoPagoModal,
  } = useFijosManager();

  if (loading && costosFijos.length === 0 && prestamos.length === 0) {
    return <TableSkeleton rows={8} />;
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-10">
      <div className="space-y-4">
        <PageHeader
          eyebrow={
            <div className="inline-flex items-center p-1 rounded-xl bg-muted/70 border border-border/60 text-xs">
              <Link
                href="/finanzas-mes"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-muted-foreground hover:text-foreground transition-colors font-medium"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Finanzas del Mes</span>
              </Link>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card text-foreground shadow-2xs ring-1 ring-border/60 font-semibold">
                <RefreshCw className="w-3.5 h-3.5 text-primary" />
                <span>Plantilla Concurrente (Base)</span>
              </div>
            </div>
          }
          title="Fijos y Préstamos"
          badge={
            <StatusBadge tone="indigo" size="sm">
              Plantilla Concurrente Maestra
            </StatusBadge>
          }
          description="Compromisos fijos recurrentes que se replican automáticamente en cada mes. Los cambios o pagos que realices en un mes específico no afectarán estos valores base."
          actions={
            <>
              <button
                type="button"
                onClick={() => setModalPrestamoOpen(true)}
                className="btn-secondary px-3.5 py-2"
              >
                <Landmark className="w-3.5 h-3.5 text-pastel-lavender-fg shrink-0" />
                <span>Nuevo Préstamo</span>
              </button>

              <button
                type="button"
                onClick={() => setModalFijoOpen(true)}
                className="btn-primary px-3.5 py-2"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Nuevo Costo Fijo</span>
              </button>
            </>
          }
        />

        {/* 3 KPI Cards Resumen */}
        <FijosHeroMetrics
          costosFijos={costosFijos}
          prestamos={prestamos}
          moneda={moneda}
        />
      </div>

      {/* 1. SECCIÓN: COSTOS FIJOS (PLANTILLA CONCURRENTE) */}
      <div className="space-y-3.5 pt-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              Costos Fijos Mensuales
            </h2>
            <p className="text-xs text-muted-foreground">
              Suscripciones, servicios básicos, vivienda y egresos fijos periódicos.
            </p>
          </div>
        </div>

        <FijosTabla
          costosFijos={costosFijos}
          tarjetas={tarjetas}
          moneda={moneda}
          loadingAction={loadingAction}
          onSelect={setDetalleItem}
          onCambiarMetodoPago={handleCambiarMetodoPagoFijo}
          onEditarBase={(cf) => setEditandoCostoFijo(cf)}
          onEliminar={handleEliminarCostoFijo}
        />
      </div>

      {/* 2. SECCIÓN: PRÉSTAMOS BANCARIOS */}
      <FijosPrestamosSection
        prestamos={prestamos}
        moneda={moneda}
        loadingAction={loadingAction}
        onOpenModalPrestamo={() => setModalPrestamoOpen(true)}
        onSelectDetalle={setDetalleItem}
        onEditarBase={(p) => setEditandoPrestamo(p)}
        onEliminar={handleEliminarPrestamo}
      />

      <FijosModals
        modalFijoOpen={modalFijoOpen}
        onCloseModalFijo={() => setModalFijoOpen(false)}
        modalPrestamoOpen={modalPrestamoOpen}
        onCloseModalPrestamo={() => setModalPrestamoOpen(false)}
        editandoCostoFijo={editandoCostoFijo}
        onCloseEditandoFijo={() => setEditandoCostoFijo(null)}
        editandoPrestamo={editandoPrestamo}
        onCloseEditandoPrestamo={() => setEditandoPrestamo(null)}
        detalleItem={detalleItem}
        onCloseDetalle={() => setDetalleItem(null)}
        periodo={periodo}
        configTc={configTc}
        moneda={moneda}
        tarjetas={tarjetas}
        confirmarEliminar={confirmarEliminar}
        onCloseConfirmarEliminar={() => setConfirmarEliminar({ open: false, tipo: 'FIJO', id: '', concepto: '' })}
        onEjecutarEliminar={ejecutarEliminarConfirmado}
        loadingEliminar={Boolean(loadingAction && loadingAction.startsWith('del-'))}
        onSuccess={refresh}
        onGuardarMontoModal={handleGuardarMontoModal}
        onCambiarMetodoPagoModal={handleCambiarMetodoPagoModal}
      />
    </div>
  );
}
