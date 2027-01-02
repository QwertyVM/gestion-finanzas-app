import { EstadoPago, MetodoPago } from '@prisma/client';
import type {
  AnalisisMediosPagoDetallado,
  EgresoConsolidado,
  MedioPagoDesgloseItem,
  ResumenGastosOperacion,
} from './types';

function round2(n: number): number {
  return Number(n.toFixed(2));
}

interface TarjetaBasica {
  id: string;
  nombre: string;
  banco: string;
  color: string;
  totalPeriodo: number;
  totalSiguientePeriodo: number;
  gastosPeriodo: Array<{
    monto: number;
    estado: EstadoPago;
    monedaOriginal?: string;
    montoOriginal?: number | null;
    tipoCambio?: number;
  }>;
  gastosSiguientePeriodo: Array<any>;
}

interface GastoDirectoBasico {
  monto: number;
  estado: EstadoPago;
  metodoPago: MetodoPago;
  monedaOriginal?: string;
  montoOriginal?: number | null;
  tipoCambio?: number;
}

export function calcularAnalisisMediosPagoDetallado(
  egresosConsolidados: EgresoConsolidado[],
  totalEgresos: number,
  tcGlobal: number
): AnalisisMediosPagoDetallado {
  const canalesMap = new Map<
    string,
    {
      id: string;
      tipo: MedioPagoDesgloseItem['tipo'];
      nombre: string;
      subtitulo: string;
      color: string;
      total: number;
      totalPagado: number;
      totalPendiente: number;
      totalAdelantado: number;
      montoUSD: number;
      conteo: number;
      desglose: { fijos: number; prestamos: number; cuotas: number; variables: number };
    }
  >();

  let totalCredito = 0;
  let conteoCredito = 0;
  let totalDirecto = 0;
  let conteoDirecto = 0;

  const getOrCreate = (
    id: string,
    tipo: MedioPagoDesgloseItem['tipo'],
    nombre: string,
    subtitulo: string,
    color: string
  ) => {
    let entry = canalesMap.get(id);
    if (!entry) {
      entry = {
        id,
        tipo,
        nombre,
        subtitulo,
        color,
        total: 0,
        totalPagado: 0,
        totalPendiente: 0,
        totalAdelantado: 0,
        montoUSD: 0,
        conteo: 0,
        desglose: { fijos: 0, prestamos: 0, cuotas: 0, variables: 0 },
      };
      canalesMap.set(id, entry);
    }
    return entry;
  };

  for (const item of egresosConsolidados) {
    let entry;

    if (item.tipo === 'PRESTAMO') {
      const bancoLabel = item.banco ? `Cuenta ${item.banco}` : 'Débito Bancario';
      entry = getOrCreate(
        'PRESTAMO_BANCO',
        'PRESTAMO_BANCO',
        'Débito Préstamos',
        bancoLabel,
        '#a78bfa'
      );
      totalDirecto += item.monto;
      conteoDirecto += 1;
    } else if (item.metodoPago === MetodoPago.TARJETA_CREDITO || item.tarjetaId) {
      const tId = item.tarjetaId ? `TARJETA:${item.tarjetaId}` : 'TARJETA:SIN_ASIGNAR';
      const tNombre = item.tarjetaNombre || 'Tarjeta de Crédito';
      const tBanco = item.tarjetaBanco || 'Crédito';
      const tColor = item.tarjetaColor || '#818cf8';
      entry = getOrCreate(tId, 'TARJETA', tNombre, tBanco, tColor);
      totalCredito += item.monto;
      conteoCredito += 1;
    } else if (item.metodoPago === MetodoPago.TRANSFERENCIA) {
      entry = getOrCreate(
        'TRANSFERENCIA',
        'TRANSFERENCIA',
        'Transferencia',
        'Cuenta bancaria directa',
        '#38bdf8'
      );
      totalDirecto += item.monto;
      conteoDirecto += 1;
    } else {
      entry = getOrCreate(
        'EFECTIVO_DEBITO',
        'EFECTIVO_DEBITO',
        'Efectivo / Débito',
        'Pago al contado',
        '#34d399'
      );
      totalDirecto += item.monto;
      conteoDirecto += 1;
    }

    entry.total += item.monto;
    entry.conteo += 1;

    if (item.monedaOriginal === 'USD') {
      const usd =
        item.montoOriginal != null
          ? Number(item.montoOriginal)
          : item.monto / (item.tipoCambio || tcGlobal || 4.0);
      entry.montoUSD += usd;
    }

    if (item.estado === EstadoPago.PAGADO) {
      entry.totalPagado += item.monto;
    } else if (item.estado === EstadoPago.ADELANTADO) {
      entry.totalAdelantado += item.monto;
    } else {
      entry.totalPendiente += item.monto;
    }

    if (item.clasificacion === 'FIJO') entry.desglose.fijos += item.monto;
    else if (item.clasificacion === 'PRESTAMO') entry.desglose.prestamos += item.monto;
    else if (item.clasificacion === 'CUOTA') entry.desglose.cuotas += item.monto;
    else entry.desglose.variables += item.monto;
  }

  const canales: MedioPagoDesgloseItem[] = Array.from(canalesMap.values())
    .map((c) => {
      const total = round2(c.total);
      return {
        id: c.id,
        tipo: c.tipo,
        nombre: c.nombre,
        subtitulo: c.subtitulo,
        color: c.color,
        total,
        totalPagado: round2(c.totalPagado),
        totalPendiente: round2(c.totalPendiente),
        totalAdelantado: round2(c.totalAdelantado),
        montoUSD: round2(c.montoUSD),
        porcentaje: totalEgresos > 0 ? round2((total / totalEgresos) * 100) : 0,
        conteo: c.conteo,
        desglose: {
          fijos: round2(c.desglose.fijos),
          prestamos: round2(c.desglose.prestamos),
          cuotas: round2(c.desglose.cuotas),
          variables: round2(c.desglose.variables),
        },
      };
    })
    .sort((a, b) => b.total - a.total);

  const totalCreditoR = round2(totalCredito);
  const totalDirectoR = round2(totalDirecto);
  const totalBase = totalEgresos > 0 ? totalEgresos : totalCreditoR + totalDirectoR;

  const resumenTipo = [
    {
      id: 'CREDITO' as const,
      label: 'Tarjetas de Crédito',
      total: totalCreditoR,
      porcentaje: totalBase > 0 ? round2((totalCreditoR / totalBase) * 100) : 0,
      conteo: conteoCredito,
      color: 'var(--chart-fixed)',
    },
    {
      id: 'DIRECTO' as const,
      label: 'Efectivo, Débito y Banco',
      total: totalDirectoR,
      porcentaje: totalBase > 0 ? round2((totalDirectoR / totalBase) * 100) : 0,
      conteo: conteoDirecto,
      color: 'var(--chart-income)',
    },
  ].filter((item) => item.total > 0);

  return {
    canales,
    resumenTipo,
    totalGeneral: round2(totalEgresos),
    medioPrincipal: canales[0] || null,
  };
}

export function calcularResumenGastosOperacion(
  tarjetasCredito: TarjetaBasica[],
  gastosDirectos: GastoDirectoBasico[],
  tcGlobal: number
): ResumenGastosOperacion {
  let totalMes = 0;
  let totalPagado = 0;
  let totalAdelantado = 0;
  let totalPendiente = 0;
  let conteoTotal = 0;
  let conteoPagado = 0;
  let conteoAdelantado = 0;
  let conteoPendiente = 0;
  let totalSiguienteMes = 0;
  let conteoSiguienteMes = 0;

  const porMedioPago: ResumenGastosOperacion['porMedioPago'] = [];

  for (const t of tarjetasCredito) {
    let tTotal = 0;
    let tPendiente = 0;
    let tUSD = 0;
    for (const g of t.gastosPeriodo) {
      tTotal += g.monto;
      totalMes += g.monto;
      conteoTotal += 1;

      if (g.monedaOriginal === 'USD') {
        const usd =
          g.montoOriginal != null
            ? Number(g.montoOriginal)
            : g.monto / (g.tipoCambio || tcGlobal || 4.0);
        tUSD += usd;
      }

      if (g.estado === EstadoPago.PAGADO) {
        totalPagado += g.monto;
        conteoPagado += 1;
      } else if (g.estado === EstadoPago.ADELANTADO) {
        totalAdelantado += g.monto;
        conteoAdelantado += 1;
      } else {
        totalPendiente += g.monto;
        conteoPendiente += 1;
        tPendiente += g.monto;
      }
    }

    totalSiguienteMes += t.totalSiguientePeriodo || 0;
    conteoSiguienteMes += t.gastosSiguientePeriodo?.length || 0;

    porMedioPago.push({
      key: t.nombre,
      label: t.nombre,
      sublabel: t.banco,
      tipo: 'TARJETA',
      color: t.color || '#818cf8',
      total: round2(tTotal),
      pendiente: round2(tPendiente),
      montoUSD: round2(tUSD),
      conteo: t.gastosPeriodo.length,
    });
  }

  let directoTotal = 0;
  let directoPendiente = 0;
  let directoUSD = 0;
  for (const g of gastosDirectos) {
    directoTotal += g.monto;
    totalMes += g.monto;
    conteoTotal += 1;

    if (g.monedaOriginal === 'USD') {
      const usd =
        g.montoOriginal != null
          ? Number(g.montoOriginal)
          : g.monto / (g.tipoCambio || tcGlobal || 4.0);
      directoUSD += usd;
    }

    if (g.estado === EstadoPago.PAGADO) {
      totalPagado += g.monto;
      conteoPagado += 1;
    } else if (g.estado === EstadoPago.ADELANTADO) {
      totalAdelantado += g.monto;
      conteoAdelantado += 1;
    } else {
      totalPendiente += g.monto;
      conteoPendiente += 1;
      directoPendiente += g.monto;
    }
  }

  if (gastosDirectos.length > 0 || porMedioPago.length > 0) {
    porMedioPago.push({
      key: 'DIRECTO',
      label: 'Efectivo / Transf.',
      sublabel: 'Pago directo',
      tipo: 'DIRECTO',
      color: '#34d399',
      total: round2(directoTotal),
      pendiente: round2(directoPendiente),
      montoUSD: round2(directoUSD),
      conteo: gastosDirectos.length,
    });
  }

  porMedioPago.sort((a, b) => b.total - a.total);

  const liquidado = totalPagado + totalAdelantado;
  return {
    totalMes: round2(totalMes),
    totalPagado: round2(totalPagado),
    totalAdelantado: round2(totalAdelantado),
    totalLiquidado: round2(liquidado),
    totalPendiente: round2(totalPendiente),
    porcentajeLiquidado: totalMes > 0 ? Math.round((liquidado / totalMes) * 100) : 0,
    conteoTotal,
    conteoPagado,
    conteoAdelantado,
    conteoPendiente,
    totalSiguienteMes: round2(totalSiguienteMes),
    conteoSiguienteMes,
    porMedioPago,
  };
}
