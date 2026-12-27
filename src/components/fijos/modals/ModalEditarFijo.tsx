'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { Home, X } from 'lucide-react';
import { FijoFormFields } from './FijoFormFields';
import { formatPeriodoLabel } from '@/lib/utils';
import { useEditarFijoForm, type TarjetaItem } from './useEditarFijoForm';

interface ModalEditarFijoProps {
  costoFijo: any | null;
  onClose: () => void;
  periodo: string;
  configTc: number;
  moneda: string;
  tarjetas: TarjetaItem[];
  onSuccess: () => Promise<void>;
}

export function ModalEditarFijo({
  costoFijo,
  onClose,
  periodo,
  configTc,
  tarjetas,
  onSuccess,
}: ModalEditarFijoProps) {
  const form = useEditarFijoForm({
    costoFijo,
    periodo,
    configTc,
    tarjetas,
    onClose,
    onSuccess,
  });

  if (!costoFijo || typeof document === 'undefined') return null;

  const diaCorte = tarjetas.find((t) => t.id === form.tarjetaId)?.diaCorte || 10;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/25 dark:bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <h3 className="font-semibold text-base text-foreground flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-pastel-sky-bg text-pastel-sky-fg border border-pastel-sky-border flex items-center justify-center">
              <Home className="w-4 h-4" />
            </span>
            <span>Editar Costo Fijo</span>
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

        <form onSubmit={form.handleSubmit} className="space-y-4 text-xs">
          <FijoFormFields
            concepto={form.concepto}
            setConcepto={form.setConcepto}
            moneda={form.monedaItem}
            setMoneda={form.setMonedaItem}
            monto={form.monto}
            setMonto={form.setMonto}
            montoUSD={form.montoUSD}
            setMontoUSD={form.setMontoUSD}
            tc={form.tc}
            setTc={form.setTc}
            configTc={configTc}
            mesInicio={form.mesDesde}
            setMesInicio={form.setMesDesde}
            mesFin={form.mesFin}
            setMesFin={form.setMesFin}
            diaVencimiento={form.diaVencimiento}
            setDiaVencimiento={form.setDiaVencimiento}
            metodoPago={form.metodoPago}
            setMetodoPago={form.setMetodoPago}
            tarjetaId={form.tarjetaId}
            setTarjetaId={form.setTarjetaId}
            tarjetas={tarjetas}
            categoriaId={form.categoriaId}
            setCategoriaId={form.setCategoriaId}
            tag={form.tag}
            setTag={form.setTag}
            categorias={form.categorias}
          />

          {form.metodoPago === 'TARJETA_CREDITO' && form.mesDesde > periodo && (
            <div className="p-3 rounded-xl bg-pastel-amber-bg border border-pastel-amber-border text-pastel-amber-fg text-[11px] leading-relaxed">
              <strong>Corte de facturación cerrado:</strong> El corte de tarjeta de{' '}
              {formatPeriodoLabel(periodo)} ya cerró (día {diaCorte}). El cambio comenzará a regir
              en <strong>{formatPeriodoLabel(form.mesDesde)}</strong>.
            </div>
          )}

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
