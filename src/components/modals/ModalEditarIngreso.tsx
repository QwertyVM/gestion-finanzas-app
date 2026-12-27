'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { DollarSign, Loader2, X, Check, Trash2 } from 'lucide-react';
import type { IngresoItem } from '@/components/dashboard/IngresoCardMobile';
import { EditarIngresoCampos } from './ingreso/EditarIngresoCampos';
import { useEditarIngresoForm } from './ingreso/useEditarIngresoForm';

interface ModalEditarIngresoProps {
  ingreso: IngresoItem | null;
  isOpen: boolean;
  onClose: () => void;
  moneda?: string;
  periodoActual: string;
  onEliminarIngreso?: (id: string) => void;
}

export function ModalEditarIngreso({
  ingreso,
  isOpen,
  onClose,
  moneda = 'S/',
  periodoActual,
  onEliminarIngreso,
}: ModalEditarIngresoProps) {
  const {
    concepto,
    setConcepto,
    monto,
    setMonto,
    fecha,
    setFecha,
    recibido,
    setRecibido,
    modoSueldo,
    setModoSueldo,
    periodoPersonalizado,
    setPeriodoPersonalizado,
    saving,
    esSueldo,
    handleSubmit,
  } = useEditarIngresoForm(ingreso, periodoActual, onClose);

  if (!isOpen || !ingreso || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/25 dark:bg-black/65 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 text-card-foreground p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border/70 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-pastel-mint-bg text-pastel-mint-fg border border-pastel-mint-border">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-foreground">Editar Ingreso</h3>
              <p className="text-[11px] text-muted-foreground">{ingreso.concepto}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <EditarIngresoCampos
            esSueldo={esSueldo}
            concepto={concepto}
            monto={monto}
            fecha={fecha}
            recibido={recibido}
            moneda={moneda}
            periodoActual={periodoActual}
            modoSueldo={modoSueldo}
            periodoPersonalizado={periodoPersonalizado}
            onConceptoChange={setConcepto}
            onMontoChange={setMonto}
            onFechaChange={setFecha}
            onRecibidoChange={setRecibido}
            onModoSueldoChange={setModoSueldo}
            onPeriodoPersonalizadoChange={setPeriodoPersonalizado}
          />

          <div className="flex items-center justify-between pt-3 border-t border-border/60">
            {!esSueldo && onEliminarIngreso ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEliminarIngreso(ingreso.id);
                }}
                className="text-pastel-rose-fg hover:bg-pastel-rose-bg px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="btn-secondary px-3.5 py-2"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary px-4 py-2"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Guardar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
