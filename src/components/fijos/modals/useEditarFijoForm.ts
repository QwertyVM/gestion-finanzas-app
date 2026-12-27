'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { getCurrentPeriodo } from '@/lib/utils';

export interface TarjetaItem {
  id: string;
  nombre: string;
  banco?: string;
  diaCorte?: number;
}

interface UseEditarFijoFormParams {
  costoFijo: any | null;
  periodo: string;
  configTc: number;
  tarjetas: TarjetaItem[];
  onClose: () => void;
  onSuccess: () => Promise<void>;
}

export function useEditarFijoForm({
  costoFijo,
  periodo,
  configTc,
  tarjetas,
  onClose,
  onSuccess,
}: UseEditarFijoFormParams) {
  const [concepto, setConcepto] = useState('');
  const [monedaItem, setMonedaItem] = useState<'PEN' | 'USD'>('PEN');
  const [monto, setMonto] = useState('');
  const [montoUSD, setMontoUSD] = useState('');
  const [tc, setTc] = useState(configTc.toString());
  const [mesDesde, setMesDesde] = useState(periodo);
  const [mesFin, setMesFin] = useState('');
  const [diaVencimiento, setDiaVencimiento] = useState(30);
  const [metodoPago, setMetodoPago] = useState<
    'EFECTIVO_DEBITO' | 'TRANSFERENCIA' | 'TARJETA_CREDITO'
  >('EFECTIVO_DEBITO');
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

  useEffect(() => {
    if (!costoFijo) return;
    setConcepto(costoFijo.concepto || '');
    setMonedaItem(costoFijo.monedaOriginal === 'USD' ? 'USD' : 'PEN');
    if (costoFijo.monedaOriginal === 'USD') {
      setMontoUSD(costoFijo.montoOriginal?.toString() || '');
      setTc(costoFijo.tipoCambio?.toString() || configTc.toString());
      setMonto(costoFijo.monto?.toString() || '');
    } else {
      setMonto(costoFijo.monto?.toString() || '');
      setMontoUSD('');
      setTc(configTc.toString());
    }

    const targetMetodo = costoFijo.metodoPago || 'EFECTIVO_DEBITO';
    const targetTarjetaId = costoFijo.tarjetaId || tarjetas[0]?.id || '';
    const tarjetaSeleccionada = tarjetas.find((t) => t.id === targetTarjetaId);

    let mesInicioDefault = periodo;
    const hoy = new Date();
    const currentPeriod = getCurrentPeriodo();

    if (targetMetodo === 'TARJETA_CREDITO') {
      const diaCorte = tarjetaSeleccionada?.diaCorte || 10;
      if (periodo <= currentPeriod && hoy.getDate() > diaCorte) {
        const prox = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
        mesInicioDefault = `${prox.getFullYear()}-${String(prox.getMonth() + 1).padStart(2, '0')}`;
      }
    }

    setMesDesde(mesInicioDefault);
    setMesFin(costoFijo.mesFin || '');
    setDiaVencimiento(costoFijo.diaVencimiento || 30);
    setMetodoPago(targetMetodo);
    setTarjetaId(targetTarjetaId);
    setCategoriaId(costoFijo.categoriaId || '');
    setTag(costoFijo.tag || '');
  }, [costoFijo, periodo, configTc, tarjetas]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!costoFijo) return;
    try {
      setLoading(true);
      let montoFinal = parseFloat(monto) || 0;
      let montoOriginalFinal: number | null = null;
      let tcFinal: number | null = null;

      if (monedaItem === 'USD') {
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

      const res = await fetch('/api/fijos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: costoFijo.id,
          concepto,
          monto: montoFinal,
          monedaOriginal: monedaItem,
          montoOriginal: montoOriginalFinal,
          tipoCambio: tcFinal,
          diaVencimiento: diaVencimiento || 30,
          mesDesde,
          mesFin: mesFin || null,
          metodoPago,
          tarjetaId: metodoPago === 'TARJETA_CREDITO' ? tarjetaId : null,
          categoriaId: categoriaId || null,
          tag: tag ? tag.trim() : null,
        }),
      });

      if (!res.ok) throw new Error('Error al actualizar costo fijo');
      toast.success('Costo fijo actualizado');
      onClose();
      await onSuccess();
    } catch (err: any) {
      toast.error(err.message || 'Error al actualizar');
    } finally {
      setLoading(false);
    }
  };

  return {
    concepto,
    setConcepto,
    monedaItem,
    setMonedaItem,
    monto,
    setMonto,
    montoUSD,
    setMontoUSD,
    tc,
    setTc,
    mesDesde,
    setMesDesde,
    mesFin,
    setMesFin,
    diaVencimiento,
    setDiaVencimiento,
    metodoPago,
    setMetodoPago,
    tarjetaId,
    setTarjetaId,
    categoriaId,
    setCategoriaId,
    tag,
    setTag,
    categorias,
    loading,
    handleSubmit,
  };
}
