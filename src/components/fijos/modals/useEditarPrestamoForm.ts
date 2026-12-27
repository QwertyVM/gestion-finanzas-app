'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface UseEditarPrestamoFormParams {
  prestamo: any | null;
  periodo: string;
  configTc: number;
  onClose: () => void;
  onSuccess: () => Promise<void>;
}

export function useEditarPrestamoForm({
  prestamo,
  periodo,
  configTc,
  onClose,
  onSuccess,
}: UseEditarPrestamoFormParams) {
  const [banco, setBanco] = useState('');
  const [concepto, setConcepto] = useState('');
  const [montoTotal, setMontoTotal] = useState('');
  const [cuotasTotales, setCuotasTotales] = useState('24');
  const [cuotaActual, setCuotaActual] = useState('1');
  const [moneda, setMoneda] = useState<'PEN' | 'USD'>('PEN');
  const [montoCuota, setMontoCuota] = useState('');
  const [cuotaUSD, setCuotaUSD] = useState('');
  const [totalUSD, setTotalUSD] = useState('');
  const [tc, setTc] = useState(configTc.toString());
  const [tea, setTea] = useState('14.50');
  const [diaPago, setDiaPago] = useState('25');
  const [mesDesde, setMesDesde] = useState(periodo);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (prestamo) {
      setBanco(prestamo.banco || '');
      setConcepto(prestamo.concepto || '');
      setMontoTotal(prestamo.montoTotal ? prestamo.montoTotal.toString() : '');
      setCuotasTotales(prestamo.cuotasTotales ? prestamo.cuotasTotales.toString() : '24');
      setCuotaActual(prestamo.cuotaActual ? prestamo.cuotaActual.toString() : '1');
      setMontoCuota(prestamo.montoCuota ? prestamo.montoCuota.toString() : '');
      setTea(prestamo.tasaInteresAnual ? prestamo.tasaInteresAnual.toString() : '14.50');
      setDiaPago(prestamo.diaPago ? prestamo.diaPago.toString() : '25');
      setMesDesde(periodo);

      const isUsd =
        prestamo.monedaOriginal === 'USD' ||
        (prestamo.concepto && prestamo.concepto.includes('$'));
      setMoneda(isUsd ? 'USD' : 'PEN');
      if (prestamo.montoOriginal) {
        setCuotaUSD(prestamo.montoOriginal.toString());
      } else if (prestamo.concepto) {
        const match = prestamo.concepto.match(/\$([0-9.]+)/);
        setCuotaUSD(match ? match[1] : '');
      } else {
        setCuotaUSD('');
      }
      setTc(prestamo.tipoCambio ? prestamo.tipoCambio.toString() : configTc.toString());
    }
  }, [prestamo, periodo, configTc]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let cuotaSoles = parseFloat(montoCuota);
    let conceptoFinal = concepto.trim();

    if (moneda === 'USD') {
      const usdCuota = parseFloat(cuotaUSD);
      const tcVal = parseFloat(tc) || configTc;
      if (isNaN(usdCuota) || usdCuota <= 0) {
        toast.error('Ingresa la cuota en dólares');
        return;
      }
      cuotaSoles = Number((usdCuota * tcVal).toFixed(2));
      if (!conceptoFinal.includes('$')) {
        conceptoFinal = `${conceptoFinal} ($${usdCuota} USD)`;
      }
    }

    if (!conceptoFinal || isNaN(cuotaSoles) || cuotaSoles <= 0) {
      toast.error('Ingresa datos válidos');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/prestamos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: prestamo.id,
          concepto: conceptoFinal,
          banco: banco.trim(),
          montoTotal: montoTotal ? parseFloat(montoTotal) : undefined,
          cuotasTotales: parseInt(cuotasTotales, 10) || undefined,
          cuotaActual: parseInt(cuotaActual, 10) || undefined,
          montoCuota: cuotaSoles,
          diaPago: Math.min(31, Math.max(1, parseInt(diaPago, 10) || 25)),
          tasaInteresAnual: parseFloat(tea),
          mesDesde,
        }),
      });

      if (!res.ok) throw new Error('Error al actualizar');
      toast.success('Préstamo actualizado sin alterar pagos pasados');
      onClose();
      await onSuccess();
    } catch (err: any) {
      toast.error(err.message || 'Error al actualizar');
    } finally {
      setLoading(false);
    }
  };

  return {
    banco,
    setBanco,
    concepto,
    setConcepto,
    montoTotal,
    setMontoTotal,
    cuotasTotales,
    setCuotasTotales,
    cuotaActual,
    setCuotaActual,
    moneda,
    setMoneda,
    montoCuota,
    setMontoCuota,
    cuotaUSD,
    setCuotaUSD,
    totalUSD,
    setTotalUSD,
    tc,
    setTc,
    tea,
    setTea,
    diaPago,
    setDiaPago,
    mesDesde,
    setMesDesde,
    loading,
    handleSubmit,
  };
}
