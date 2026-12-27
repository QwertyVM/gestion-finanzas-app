'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { useDynamicRecordModal } from './hooks/useDynamicRecordModal';
import { RecordTypeSelector } from './record/RecordTypeSelector';
import { RecordAmountSection } from './record/RecordAmountSection';
import { RecordPaymentDetails } from './record/RecordPaymentDetails';
import { RecordIngresoAsignadoSelector } from './record/RecordIngresoAsignadoSelector';
import { RecordCategoryChips } from './record/RecordCategoryChips';
import { RecordDateAndStatus } from './record/RecordDateAndStatus';
import { RecordNotesAndFooter } from './record/RecordNotesAndFooter';

const PLACEHOLDERS = {
  GASTO: 'Ej: Supermercado Wong, Almuerzo, Uber, Ropa',
  INGRESO: 'Ej: Sueldo fin de mes, Venta, Bono Freelance',
  FIJO: 'Ej: Alquiler, Internet Fibra, Netflix, Gimnasio',
  PRESTAMO: 'Ej: Préstamo Personal, Crédito Vehicular, Préstamo Efectivo',
};

export function DynamicRecordModal() {
  const m = useDynamicRecordModal();

  if (!m.isRecordModalOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] bg-foreground/25 dark:bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150">
      <div
        className="w-full sm:max-w-xl max-h-[92vh] sm:max-h-[88vh] bg-card border-t sm:border border-border rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dynamic-record-title"
      >
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full" />
        </div>

        <RecordTypeSelector
          tipoActivo={m.tipoActivo}
          onTipoChange={m.setTipoActivo}
          onClose={m.closeRecordModal}
        />

        <form onSubmit={m.handleSubmit} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center justify-between">
              <span>¿Qué compraste o gastaste? (Concepto):</span>
              <span className="text-[10px] text-muted-foreground font-normal">Requerido</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={m.concepto}
              onChange={(e) => m.setConcepto(e.target.value)}
              placeholder={PLACEHOLDERS[m.tipoActivo]}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-subtle/60 border border-input text-foreground text-sm outline-none focus:ring-2 focus:ring-ring transition placeholder:text-muted-foreground/60 shadow-2xs"
            />
          </div>

          <RecordCategoryChips
            categorias={m.categorias}
            categoriaId={m.categoriaId}
            onSelectCategoria={m.handleSelectCategoria}
            tag={m.tag}
            onSelectTag={m.setTag}
          />

          <RecordPaymentDetails
            tipoActivo={m.tipoActivo}
            tipoIngreso={m.tipoIngreso}
            setTipoIngreso={m.setTipoIngreso}
            bancoPrestamo={m.bancoPrestamo}
            setBancoPrestamo={m.setBancoPrestamo}
            cuotasTotalesPrestamo={m.cuotasTotalesPrestamo}
            setCuotasTotalesPrestamo={m.setCuotasTotalesPrestamo}
            cuotaInicialPrestamo={m.cuotaInicialPrestamo}
            setCuotaInicialPrestamo={m.setCuotaInicialPrestamo}
            teaPrestamo={m.teaPrestamo}
            setTeaPrestamo={m.setTeaPrestamo}
            montoSoles={m.montoSoles}
            metodoPago={m.metodoPago}
            setMetodoPago={m.setMetodoPago}
            tarjetas={m.tarjetas}
            tarjetaId={m.tarjetaId}
            setTarjetaId={m.setTarjetaId}
            totalCuotas={m.totalCuotas}
            setTotalCuotas={m.setTotalCuotas}
            previewTarjeta={m.previewTarjeta}
          />

          {m.tipoActivo !== 'INGRESO' && m.ingresos.length > 1 && (
            <RecordIngresoAsignadoSelector
              ingresos={m.ingresos}
              ingresoId={m.ingresoId}
              onSelectIngreso={m.setIngresoId}
              moneda={m.moneda === 'PEN' ? 'S/' : '$'}
            />
          )}

          <RecordDateAndStatus
            tipoActivo={m.tipoActivo}
            fecha={m.fecha}
            setFecha={m.setFecha}
            setQuickDate={m.setQuickDate}
            ingresoRecibido={m.ingresoRecibido}
            setIngresoRecibido={m.setIngresoRecibido}
            estadoGasto={m.estadoGasto}
            setEstadoGasto={m.setEstadoGasto}
          />

          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-foreground flex items-center justify-between">
              <span>Monto total del movimiento:</span>
              <span className="text-[10px] text-muted-foreground font-normal">Final</span>
            </label>
            <RecordAmountSection
              moneda={m.moneda}
              setMoneda={m.setMoneda}
              montoInput={m.montoInput}
              setMontoInput={m.setMontoInput}
              tipoCambioInput={m.tipoCambioInput}
              setTipoCambioInput={m.setTipoCambioInput}
              montoSoles={m.montoSoles}
              amountInputRef={m.amountInputRef}
              handleAddAmount={m.handleAddAmount}
              handleClearAmount={m.handleClearAmount}
            />
          </div>

          <RecordNotesAndFooter
            tipoActivo={m.tipoActivo}
            notas={m.notas}
            setNotas={m.setNotas}
            showNotes={m.showNotes}
            setShowNotes={m.setShowNotes}
            seguirRegistrando={m.seguirRegistrando}
            setSeguirRegistrando={m.setSeguirRegistrando}
            submitting={m.submitting}
            onClose={m.closeRecordModal}
          />
        </form>
      </div>
    </div>,
    document.body
  );
}
