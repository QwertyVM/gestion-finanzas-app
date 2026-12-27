'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { Pencil, X, Lock } from 'lucide-react';
import { formatPeriodoLabel } from '@/lib/utils';
import { PrestamoModalFormFields } from './PrestamoModalFormFields';
import { useEditarPrestamoForm } from './useEditarPrestamoForm';

interface ModalEditarPrestamoProps {
  prestamo: any | null;
  onClose: () => void;
  periodo: string;
  configTc: number;
  onSuccess: () => Promise<void>;
}

export function ModalEditarPrestamo({
  prestamo,
  onClose,
  periodo,
  configTc,
  onSuccess,
}: ModalEditarPrestamoProps) {
  const form = useEditarPrestamoForm({
    prestamo,
    periodo,
    configTc,
    onClose,
    onSuccess,
  });

  if (!prestamo || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/25 dark:bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <h3 className="font-semibold text-base text-foreground flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-pastel-lavender-bg text-pastel-lavender-fg border border-pastel-lavender-border flex items-center justify-center">
              <Pencil className="w-4 h-4" />
            </span>
            <span>Editar Condiciones del Préstamo</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 rounded-xl bg-pastel-lavender-bg border border-pastel-lavender-border text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-pastel-lavender-fg">
            <Lock className="w-3.5 h-3.5" />
            <span>Edición No Retroactiva Garantizada</span>
          </div>
          <p className="text-[11px] text-pastel-lavender-fg/90 leading-relaxed">
            Este ajuste solo afectará las cuotas pendientes a partir de{' '}
            {formatPeriodoLabel(form.mesDesde)}. Los pagos de meses anteriores permanecen intactos.
          </p>
        </div>

        <form onSubmit={form.handleSubmit} className="space-y-4 text-xs">
          <PrestamoModalFormFields
            banco={form.banco}
            setBanco={form.setBanco}
            concepto={form.concepto}
            setConcepto={form.setConcepto}
            moneda={form.moneda}
            setMoneda={form.setMoneda}
            montoCuota={form.montoCuota}
            setMontoCuota={form.setMontoCuota}
            montoTotal={form.montoTotal}
            setMontoTotal={form.setMontoTotal}
            cuotaUSD={form.cuotaUSD}
            setCuotaUSD={form.setCuotaUSD}
            totalUSD={form.totalUSD}
            setTotalUSD={form.setTotalUSD}
            tc={form.tc}
            setTc={form.setTc}
            configTc={configTc}
            cuotasTotales={form.cuotasTotales}
            setCuotasTotales={form.setCuotasTotales}
            cuotaInicial={form.cuotaActual}
            setCuotaInicial={form.setCuotaActual}
            tea={form.tea}
            setTea={form.setTea}
            diaPago={form.diaPago}
            setDiaPago={form.setDiaPago}
            periodoInicio={form.mesDesde}
            setPeriodoInicio={form.setMesDesde}
          />

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-border/70">
            <button type="button" onClick={onClose} className="btn-secondary px-4 py-2">
              Cancelar
            </button>
            <button type="submit" disabled={form.loading} className="btn-primary px-5 py-2">
              {form.loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
