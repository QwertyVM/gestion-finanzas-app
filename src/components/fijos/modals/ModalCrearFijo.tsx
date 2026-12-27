'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Home, X } from 'lucide-react';
import { toast } from 'sonner';
import { FijoFormFields } from './FijoFormFields';

interface TarjetaItem {
  id: string;
  nombre: string;
  banco?: string;
}

interface ModalCrearFijoProps {
  open: boolean;
  onClose: () => void;
  periodo: string;
  configTc: number;
  tarjetas: TarjetaItem[];
  onSuccess: () => Promise<void>;
}

export function ModalCrearFijo({
  open,
  onClose,
  periodo,
  configTc,
  tarjetas,
  onSuccess,
}: ModalCrearFijoProps) {
  const [concepto, setConcepto] = useState('');
  const [moneda, setMoneda] = useState<'PEN' | 'USD'>('PEN');
  const [monto, setMonto] = useState('');
  const [montoUSD, setMontoUSD] = useState('');
  const [tc, setTc] = useState(configTc.toString());
  const [mesInicio, setMesInicio] = useState(periodo);
  const [mesFin, setMesFin] = useState('');
  const [diaVencimiento, setDiaVencimiento] = useState(30);
  const [metodoPago, setMetodoPago] = useState<'EFECTIVO_DEBITO' | 'TRANSFERENCIA' | 'TARJETA_CREDITO'>('EFECTIVO_DEBITO');
  const [tarjetaId, setTarjetaId] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [tag, setTag] = useState('');
  const [categorias, setCategorias] = useState<Array<{ id: string; nombre: string }>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/categorias')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setCategorias(data);
      })
      .catch(() => {});
  }, []);

  if (!open || typeof document === 'undefined') return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      let montoFinal = parseFloat(monto) || 0;
      let montoOriginalFinal: number | null = null;
      let tcFinal: number | null = null;

      if (moneda === 'USD') {
        const usdVal = parseFloat(montoUSD) || 0;
        const tcVal = parseFloat(tc) || configTc;
        montoOriginalFinal = usdVal;
        tcFinal = tcVal;
        montoFinal = Number((usdVal * tcVal).toFixed(2));
      }

      if (montoFinal <= 0) {
        toast.error('El monto debe ser mayor a 0');
        return;
      }

      const res = await fetch('/api/fijos/nuevo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          concepto,
          monto: montoFinal,
          monedaOriginal: moneda,
          montoOriginal: montoOriginalFinal,
          tipoCambio: tcFinal,
          diaVencimiento: diaVencimiento || 30,
          mesInicio,
          mesFin: mesFin || null,
          metodoPago,
          tarjetaId: metodoPago === 'TARJETA_CREDITO' ? tarjetaId : null,
          categoriaId: categoriaId || null,
          tag: tag ? tag.trim() : null,
          periodo,
        }),
      });

      if (!res.ok) throw new Error('Error al crear costo fijo');
      toast.success('Costo fijo registrado');
      onClose();
      setConcepto('');
      setMonto('');
      setMontoUSD('');
      setMoneda('PEN');
      setMetodoPago('EFECTIVO_DEBITO');
      setTarjetaId(tarjetas[0]?.id || '');
      setCategoriaId('');
      setTag('');
      await onSuccess();
    } catch (err: any) {
      toast.error(err.message || 'Error al crear');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/25 dark:bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <h3 className="font-semibold text-base text-foreground flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-pastel-sky-bg text-pastel-sky-fg border border-pastel-sky-border flex items-center justify-center">
              <Home className="w-4 h-4" />
            </span>
            <span>Nuevo Costo Fijo Recurrente</span>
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

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <FijoFormFields
            concepto={concepto}
            setConcepto={setConcepto}
            moneda={moneda}
            setMoneda={setMoneda}
            monto={monto}
            setMonto={setMonto}
            montoUSD={montoUSD}
            setMontoUSD={setMontoUSD}
            tc={tc}
            setTc={setTc}
            configTc={configTc}
            mesInicio={mesInicio}
            setMesInicio={setMesInicio}
            mesFin={mesFin}
            setMesFin={setMesFin}
            diaVencimiento={diaVencimiento}
            setDiaVencimiento={setDiaVencimiento}
            metodoPago={metodoPago}
            setMetodoPago={setMetodoPago}
            tarjetaId={tarjetaId}
            setTarjetaId={setTarjetaId}
            tarjetas={tarjetas}
            categoriaId={categoriaId}
            setCategoriaId={setCategoriaId}
            tag={tag}
            setTag={setTag}
            categorias={categorias}
          />

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-border/70">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-4 py-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary px-5 py-2"
            >
              {loading ? 'Guardando...' : 'Guardar Costo Fijo'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
