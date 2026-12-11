import prisma from '@/lib/prisma';
import { EstadoPago, MetodoPago } from '@prisma/client';
import { limpiarConceptoCuota } from '@/lib/utils';
import { clasificarItemBackend } from './clasificacion';
import type {
  PlanillaCelda,
  PlanillaDeudaRestante,
  PlanillaFila,
} from './planilla-types';

export function parseUsdFallback(
  monedaOriginal: string | null | undefined,
  montoOriginal: number | null | undefined,
  notas: string | null | undefined,
  concepto: string
): { moneda: 'PEN' | 'USD'; montoUSD: number | null } {
  let moneda: 'PEN' | 'USD' = monedaOriginal === 'USD' ? 'USD' : 'PEN';
  let montoUSD = montoOriginal && montoOriginal > 0 ? Number(montoOriginal) : null;

  if (moneda !== 'USD') {
    if (notas && notas.includes('USD: $')) {
      const m = notas.match(/USD:\s*\$([0-9]+(?:\.[0-9]+)?)/);
      if (m) {
        moneda = 'USD';
        montoUSD = parseFloat(m[1]);
      }
    } else {
      const m = concepto.match(/\$([0-9]+(?:\.[0-9]+)?)/);
      if (m) {
        moneda = 'USD';
        montoUSD = parseFloat(m[1]);
      }
    }
  }
  if (moneda === 'PEN') montoUSD = null;
  return { moneda, montoUSD };
}

export function formatMedioPago(
  metodoPago: MetodoPago | string | null | undefined,
  tarjeta: { banco?: string | null; nombre?: string | null; color?: string | null } | null | undefined
): { label: string; sublabel: string | null; color: string | null; esTarjeta: boolean } {
  if (metodoPago === MetodoPago.TARJETA_CREDITO && tarjeta) {
    const banco = (tarjeta.banco || tarjeta.nombre || 'TARJETA').trim().toUpperCase();
    return {
      label: banco,
      sublabel: tarjeta.nombre || null,
      color: tarjeta.color || '#0a2540',
      esTarjeta: true,
    };
  }
  if (metodoPago === MetodoPago.TRANSFERENCIA) {
    return { label: 'TRANSF.', sublabel: 'Transferencia', color: null, esTarjeta: false };
  }
  return { label: 'EFECTIVO', sublabel: 'Efectivo / Débito', color: null, esTarjeta: false };
}

export function buildFilasCostosFijos(params: {
  costosFijosDb: any[];
  periodos: string[];
  tcGlobal: number;
  resolverColumnaId: (periodo: string, ingresoId?: string | null) => string;
}): PlanillaFila[] {
  const { costosFijosDb, periodos, tcGlobal, resolverColumnaId } = params;
  const filas: PlanillaFila[] = [];

  for (const cf of costosFijosDb) {
    const regPorPeriodo = new Map<string, any>(cf.registrosMes.map((r: any) => [r.periodo, r]));
    const celdas: Record<string, PlanillaCelda> = {};
    let montoUsdRef: number | null = null;
    let monedaRow: 'PEN' | 'USD' = 'PEN';

    const regConTarjeta = cf.registrosMes.find(
      (r: any) => !r.excluido && r.metodoPago === MetodoPago.TARJETA_CREDITO && r.tarjeta
    );
    const mpBase =
      cf.metodoPago === MetodoPago.TARJETA_CREDITO && cf.tarjeta
        ? formatMedioPago(cf.metodoPago, cf.tarjeta)
        : regConTarjeta
        ? formatMedioPago(regConTarjeta.metodoPago, regConTarjeta.tarjeta)
        : formatMedioPago(cf.metodoPago, cf.tarjeta);
    const catBase = cf.categoria?.nombre || 'General';

    for (const p of periodos) {
      if (cf.mesInicio && p < cf.mesInicio) continue;
      if (cf.mesFin && p > cf.mesFin) continue;
      const reg = regPorPeriodo.get(p);
      if (reg?.excluido) continue;

      const conceptoFinal = reg?.concepto?.trim() || cf.concepto;
      const tc = reg?.tipoCambio
        ? Number(reg.tipoCambio)
        : cf.tipoCambio
        ? Number(cf.tipoCambio)
        : tcGlobal;

      const { moneda, montoUSD } = parseUsdFallback(
        reg?.monedaOriginal || cf.monedaOriginal,
        reg?.montoOriginal !== null && reg?.montoOriginal !== undefined
          ? Number(reg.montoOriginal)
          : cf.montoOriginal !== null && cf.montoOriginal !== undefined
          ? Number(cf.montoOriginal)
          : null,
        reg?.notas,
        conceptoFinal
      );

      let montoNum = reg ? Number(reg.monto) : Number(cf.monto);
      if (moneda === 'USD' && montoUSD && montoUSD > 0) {
        montoNum = Number((montoUSD * tc).toFixed(2));
        monedaRow = 'USD';
        montoUsdRef = montoUSD;
      }

      const colId = resolverColumnaId(p, reg?.ingresoId);
      const estado = reg ? reg.estado : EstadoPago.PENDIENTE;
      const catNombreMes = reg?.categoria?.nombre || catBase;

      celdas[colId] = {
        itemId: `fijo-${cf.id}`,
        dbId: cf.id,
        tipo: 'FIJO',
        periodo: p,
        columnaId: colId,
        ingresoId: reg?.ingresoId || null,
        categoria: catNombreMes,
        monto: montoNum,
        monedaOriginal: moneda,
        montoOriginal: montoUSD,
        tipoCambio: tc,
        estado,
        cuotaActual: null,
        totalCuotas: null,
        notas: reg?.notas || null,
      };
    }

    if (Object.keys(celdas).length > 0) {
      filas.push({
        rowKey: `fijo:${cf.id}`,
        tipo: 'FIJO',
        clasificacion: 'FIJO',
        medioPagoLabel: mpBase.label,
        medioPagoSublabel: mpBase.sublabel,
        medioPagoColor: mpBase.color,
        esTarjeta: mpBase.esTarjeta,
        concepto: cf.concepto,
        subtexto: cf.tag || catBase,
        categoria: catBase,
        categoriaId: cf.categoriaId || null,
        tag: cf.tag || null,
        monedaOriginal: monedaRow,
        montoUsdReferencia: montoUsdRef,
        deudaRestante: null,
        orden: cf.orden ?? 0,
        celdas,
      });
    }
  }

  return filas;
}

export function buildFilasPrestamos(params: {
  prestamosDb: any[];
  periodos: string[];
  tcGlobal: number;
  resolverColumnaId: (periodo: string, ingresoId?: string | null) => string;
}): PlanillaFila[] {
  const { prestamosDb, periodos, tcGlobal, resolverColumnaId } = params;
  const periodosSet = new Set(periodos);
  const filas: PlanillaFila[] = [];

  for (const p of prestamosDb) {
    const cuotasVentana = p.cuotas.filter((c: any) => periodosSet.has(c.periodo));
    if (cuotasVentana.length === 0) continue;

    const celdas: Record<string, PlanillaCelda> = {};
    let montoUsdRef: number | null = null;
    let monedaRow: 'PEN' | 'USD' = 'PEN';
    const catNombre = 'Préstamos & Deudas';

    let deudaPrestamoMonto = 0;
    let deudaPrestamoCuotasPendientes = 0;
    for (const cAll of p.cuotas) {
      if (cAll.estado !== EstadoPago.PENDIENTE) continue;
      const tcAll = cAll.tipoCambio ? Number(cAll.tipoCambio) : p.tipoCambio ? Number(p.tipoCambio) : tcGlobal;
      const { moneda: monAll, montoUSD: usdAll } = parseUsdFallback(
        cAll.monedaOriginal || p.monedaOriginal,
        cAll.montoOriginal !== null && cAll.montoOriginal !== undefined
          ? Number(cAll.montoOriginal)
          : p.montoOriginal !== null && p.montoOriginal !== undefined
          ? Number(p.montoOriginal)
          : null,
        null,
        p.concepto
      );
      const montoAll =
        monAll === 'USD' && usdAll && usdAll > 0
          ? Number((usdAll * tcAll).toFixed(2))
          : Number(cAll.monto);
      deudaPrestamoMonto += montoAll;
      deudaPrestamoCuotasPendientes++;
    }

    for (const c of cuotasVentana) {
      const tc = c.tipoCambio ? Number(c.tipoCambio) : p.tipoCambio ? Number(p.tipoCambio) : tcGlobal;
      const { moneda, montoUSD } = parseUsdFallback(
        c.monedaOriginal || p.monedaOriginal,
        c.montoOriginal !== null && c.montoOriginal !== undefined
          ? Number(c.montoOriginal)
          : p.montoOriginal !== null && p.montoOriginal !== undefined
          ? Number(p.montoOriginal)
          : null,
        null,
        p.concepto
      );

      let montoNum = Number(c.monto);
      if (moneda === 'USD' && montoUSD && montoUSD > 0) {
        montoNum = Number((montoUSD * tc).toFixed(2));
        monedaRow = 'USD';
        montoUsdRef = montoUSD;
      }

      const colId = resolverColumnaId(c.periodo, c.ingresoId);

      celdas[colId] = {
        itemId: `prestamo-${c.id}`,
        dbId: c.id,
        tipo: 'PRESTAMO',
        periodo: c.periodo,
        columnaId: colId,
        ingresoId: c.ingresoId || null,
        categoria: '20% Ahorro & Deuda',
        monto: montoNum,
        monedaOriginal: moneda,
        montoOriginal: montoUSD,
        tipoCambio: tc,
        estado: c.estado,
        cuotaActual: c.numeroCuota,
        totalCuotas: p.cuotasTotales,
        notas: null,
      };
    }

    filas.push({
      rowKey: `prestamo:${p.id}`,
      tipo: 'PRESTAMO',
      clasificacion: 'PRESTAMO',
      medioPagoLabel: (p.banco || 'PRÉSTAMO').trim().toUpperCase(),
      medioPagoSublabel: `Préstamo bancario · ${p.banco}`,
      medioPagoColor: '#7c3aed',
      esTarjeta: false,
      concepto: p.cuotasTotales > 1 ? `${p.concepto} (${p.cuotasTotales} cuotas)` : p.concepto,
      subtexto: p.banco,
      categoria: catNombre,
      categoriaId: null,
      tag: 'Préstamos',
      monedaOriginal: monedaRow,
      montoUsdReferencia: montoUsdRef,
      deudaRestante: {
        montoRestante: Number(deudaPrestamoMonto.toFixed(2)),
        cuotasPendientes: deudaPrestamoCuotasPendientes,
        cuotasTotales: Math.max(p.cuotasTotales, p.cuotas.length),
      },
      orden: p.orden ?? 0,
      celdas,
    });
  }

  return filas;
}

export async function buildFilasGastos(params: {
  usuarioId: string;
  gastosDb: any[];
  tcGlobal: number;
  resolverColumnaId: (periodo: string, ingresoId?: string | null) => string;
}): Promise<PlanillaFila[]> {
  const { usuarioId, gastosDb, tcGlobal, resolverColumnaId } = params;

  const seriePadreIds = Array.from(
    new Set(
      gastosDb
        .filter((g) => (g.totalCuotas || 1) > 1 || Boolean(g.gastoPadreId))
        .map((g) => g.gastoPadreId || g.id)
    )
  );
  const deudaSerieMap = new Map<string, PlanillaDeudaRestante>();

  if (seriePadreIds.length > 0) {
    const todasCuotasSeries = await prisma.gasto.findMany({
      where: {
        usuarioId,
        OR: [{ id: { in: seriePadreIds } }, { gastoPadreId: { in: seriePadreIds } }],
      },
      select: {
        id: true,
        gastoPadreId: true,
        monto: true,
        monedaOriginal: true,
        montoOriginal: true,
        tipoCambio: true,
        estado: true,
        totalCuotas: true,
      },
    });

    const agrupadasSerie = new Map<string, typeof todasCuotasSeries>();
    for (const c of todasCuotasSeries) {
      const rootId = c.gastoPadreId || c.id;
      const arr = agrupadasSerie.get(rootId) || [];
      arr.push(c);
      agrupadasSerie.set(rootId, arr);
    }

    for (const [rootId, cuotasSerie] of agrupadasSerie.entries()) {
      let montoRestante = 0;
      let cuotasPendientes = 0;
      let maxTotalCuotas = cuotasSerie.length;
      for (const c of cuotasSerie) {
        if ((c.totalCuotas || 1) > maxTotalCuotas) {
          maxTotalCuotas = c.totalCuotas;
        }
        if (c.estado !== EstadoPago.PENDIENTE) continue;
        const esUsdC = c.monedaOriginal === 'USD';
        const usdC = esUsdC
          ? c.montoOriginal
            ? Number(c.montoOriginal)
            : Number(c.monto) / (Number(c.tipoCambio) || tcGlobal)
          : null;
        const montoC =
          esUsdC && usdC != null ? Number((usdC * tcGlobal).toFixed(2)) : Number(c.monto);
        montoRestante += montoC;
        cuotasPendientes++;
      }
      deudaSerieMap.set(rootId, {
        montoRestante: Number(montoRestante.toFixed(2)),
        cuotasPendientes,
        cuotasTotales: maxTotalCuotas,
      });
    }
  }

  const filas: PlanillaFila[] = [];
  const filasCuotasMap = new Map<string, PlanillaFila>();

  for (const g of gastosDb) {
    const esTarjeta = g.metodoPago === MetodoPago.TARJETA_CREDITO;
    const catNombre = g.categoria?.nombre || 'General';
    const clasif = clasificarItemBackend({
      tipo: esTarjeta ? 'TARJETA' : 'DIRECTO',
      concepto: g.concepto,
      categoria: catNombre,
      totalCuotas: g.totalCuotas,
      clasificacionBD: g.clasificacion,
    });

    const esUSD = g.monedaOriginal === 'USD';
    const montoUSD = esUSD
      ? g.montoOriginal
        ? Number(g.montoOriginal)
        : Number(g.monto) / (Number(g.tipoCambio) || tcGlobal)
      : null;
    // Paridad exacta con resumen-service.ts: gastos USD se valorizan al TC global vigente
    const tc = esUSD ? tcGlobal : Number(g.tipoCambio || tcGlobal);
    const montoNum =
      esUSD && montoUSD != null ? Number((montoUSD * tcGlobal).toFixed(2)) : Number(g.monto);

    const colId = resolverColumnaId(g.periodoPago, g.ingresoId);
    const mp = formatMedioPago(g.metodoPago, g.tarjeta);

    const celda: PlanillaCelda = {
      itemId: g.id,
      dbId: g.id,
      tipo: esTarjeta ? 'TARJETA' : 'DIRECTO',
      periodo: g.periodoPago,
      columnaId: colId,
      ingresoId: g.ingresoId || null,
      categoria: catNombre,
      monto: montoNum,
      monedaOriginal: esUSD ? 'USD' : 'PEN',
      montoOriginal: montoUSD ? Number(montoUSD.toFixed(2)) : null,
      tipoCambio: tc,
      estado: g.estado,
      cuotaActual: g.totalCuotas > 1 ? g.cuotaActual : null,
      totalCuotas: g.totalCuotas > 1 ? g.totalCuotas : null,
      notas: g.notas || null,
    };

    const esSerieCuotas = (g.totalCuotas || 1) > 1 || Boolean(g.gastoPadreId);
    if (esSerieCuotas) {
      const serieKey = `cuota:${g.gastoPadreId || g.id}`;
      const filaExistente = filasCuotasMap.get(serieKey);
      if (filaExistente && !filaExistente.celdas[colId]) {
        filaExistente.celdas[colId] = celda;
        if (esUSD && montoUSD) {
          filaExistente.monedaOriginal = 'USD';
          filaExistente.montoUsdReferencia = Number(montoUSD.toFixed(2));
        }
        continue;
      }
      if (!filaExistente) {
        const rootId = g.gastoPadreId || g.id;
        const nuevaFila: PlanillaFila = {
          rowKey: serieKey,
          tipo: esTarjeta ? 'TARJETA' : 'DIRECTO',
          clasificacion: clasif.clasificacion,
          medioPagoLabel: mp.label,
          medioPagoSublabel: mp.sublabel,
          medioPagoColor: mp.color,
          esTarjeta: mp.esTarjeta,
          concepto: limpiarConceptoCuota(g.concepto),
          subtexto: `${g.totalCuotas} cuotas`,
          categoria: catNombre,
          categoriaId: g.categoriaId || null,
          tag: g.tag || null,
          monedaOriginal: esUSD ? 'USD' : 'PEN',
          montoUsdReferencia: montoUSD ? Number(montoUSD.toFixed(2)) : null,
          deudaRestante: deudaSerieMap.get(rootId) || null,
          orden: g.orden ?? 0,
          celdas: { [colId]: celda },
        };
        filasCuotasMap.set(serieKey, nuevaFila);
        filas.push(nuevaFila);
        continue;
      }
    }

    filas.push({
      rowKey: `gasto:${g.id}`,
      tipo: esTarjeta ? 'TARJETA' : 'DIRECTO',
      clasificacion: clasif.clasificacion,
      medioPagoLabel: mp.label,
      medioPagoSublabel: mp.sublabel,
      medioPagoColor: mp.color,
      esTarjeta: mp.esTarjeta,
      concepto: g.concepto,
      subtexto: g.tag || catNombre,
      categoria: catNombre,
      categoriaId: g.categoriaId || null,
      tag: g.tag || null,
      monedaOriginal: esUSD ? 'USD' : 'PEN',
      montoUsdReferencia: montoUSD ? Number(montoUSD.toFixed(2)) : null,
      deudaRestante: null,
      orden: g.orden ?? 0,
      celdas: { [colId]: celda },
    });
  }

  return filas;
}

export async function calcularDeudaGlobalUsuario(
  usuarioId: string,
  tcGlobal: number
): Promise<number> {
  const [cuotasPrestamosPend, cuotasGastosPend] = await Promise.all([
    prisma.cuotaPrestamo.findMany({
      where: {
        estado: EstadoPago.PENDIENTE,
        prestamo: { usuarioId, activo: true },
      },
      select: {
        monto: true,
        monedaOriginal: true,
        montoOriginal: true,
        tipoCambio: true,
        prestamo: {
          select: {
            concepto: true,
            monedaOriginal: true,
            montoOriginal: true,
            tipoCambio: true,
          },
        },
      },
    }),
    prisma.gasto.findMany({
      where: {
        usuarioId,
        estado: EstadoPago.PENDIENTE,
        OR: [{ totalCuotas: { gt: 1 } }, { gastoPadreId: { not: null } }],
      },
      select: {
        monto: true,
        monedaOriginal: true,
        montoOriginal: true,
        tipoCambio: true,
      },
    }),
  ]);

  let total = 0;

  for (const c of cuotasPrestamosPend) {
    const tc = c.tipoCambio
      ? Number(c.tipoCambio)
      : c.prestamo.tipoCambio
      ? Number(c.prestamo.tipoCambio)
      : tcGlobal;
    const { moneda, montoUSD } = parseUsdFallback(
      c.monedaOriginal || c.prestamo.monedaOriginal,
      c.montoOriginal !== null && c.montoOriginal !== undefined
        ? Number(c.montoOriginal)
        : c.prestamo.montoOriginal !== null && c.prestamo.montoOriginal !== undefined
        ? Number(c.prestamo.montoOriginal)
        : null,
      null,
      c.prestamo.concepto
    );
    total += moneda === 'USD' && montoUSD && montoUSD > 0 ? montoUSD * tc : Number(c.monto);
  }

  for (const g of cuotasGastosPend) {
    const esUsd = g.monedaOriginal === 'USD';
    const usd = esUsd
      ? g.montoOriginal
        ? Number(g.montoOriginal)
        : Number(g.monto) / (Number(g.tipoCambio) || tcGlobal)
      : null;
    total += esUsd && usd != null ? usd * tcGlobal : Number(g.monto);
  }

  return Number(total.toFixed(2));
}
