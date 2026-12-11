import prisma from '@/lib/prisma';
import { EstadoPago, MetodoPago } from '@prisma/client';
import type { DetalleItemData } from '@/components/modals/detalle/types';
import { clasificarItemBackend, obtenerColorCategoriaBackend } from './clasificacion';
import { parseUsdFallback } from './planilla-rows';

export async function getDetalleItemPlanilla(params: {
  usuario: any;
  tipo: 'FIJO' | 'PRESTAMO' | 'TARJETA' | 'DIRECTO';
  dbId: string;
  periodo?: string | null;
}): Promise<DetalleItemData | null> {
  const { usuario, tipo, dbId, periodo } = params;
  const uId: string = usuario.id;
  const tcGlobal = Number(usuario.tipoCambioUSD || 4.0);

  if (tipo === 'FIJO') {
    const cf = await prisma.costoFijo.findFirst({
      where: { id: dbId, usuarioId: uId },
      include: {
        categoria: true,
        tarjeta: true,
        registrosMes: {
          where: { periodo: periodo || '__NONE__' },
          include: {
            categoria: true,
            tarjeta: true,
            ingreso: { select: { id: true, concepto: true, tipo: true } },
          },
          take: 1,
        },
      },
    });
    if (!cf) return null;

    const reg = cf.registrosMes[0];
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

    const montoNum =
      moneda === 'USD' && montoUSD && montoUSD > 0
        ? Number((montoUSD * tc).toFixed(2))
        : reg
        ? Number(reg.monto)
        : Number(cf.monto);

    const metodoPagoMes = reg?.metodoPago || cf.metodoPago;
    const tarjetaMes =
      metodoPagoMes === MetodoPago.TARJETA_CREDITO ? reg?.tarjeta || cf.tarjeta : null;
    const catNombreMes = reg?.categoria?.nombre || cf.categoria?.nombre || 'General';
    const catMeta = obtenerColorCategoriaBackend(catNombreMes);
    const tagMes = reg?.tag !== undefined && reg?.tag !== null ? reg.tag : cf.tag || null;

    return {
      id: `fijo-${cf.id}`,
      dbId: cf.id,
      tipo: 'FIJO',
      clasificacion: 'FIJO',
      concepto: conceptoFinal,
      categoria: catNombreMes,
      categoriaId: reg?.categoriaId || cf.categoriaId || null,
      categoriaColor: reg?.categoria?.color || cf.categoria?.color || catMeta.color,
      categoriaIcono: reg?.categoria?.icono || cf.categoria?.icono || catMeta.icono,
      tag: tagMes,
      monto: montoNum,
      monedaOriginal: moneda,
      montoOriginal: montoUSD,
      tipoCambio: tc,
      periodoPago: periodo || undefined,
      diaVencimiento: cf.diaVencimiento,
      estado: reg ? reg.estado : EstadoPago.PENDIENTE,
      fechaPagoReal: reg?.fechaPagoReal ? reg.fechaPagoReal.toISOString() : null,
      fechaRegistro: cf.createdAt.toISOString(),
      notas: reg?.notas || null,
      metodoPago: metodoPagoMes,
      tarjetaId: tarjetaMes?.id || null,
      tarjetaNombre: tarjetaMes?.nombre || null,
      tarjetaBanco: tarjetaMes?.banco || null,
      tarjetaColor: tarjetaMes?.color || null,
      tarjetaUltimosCuatro: tarjetaMes?.ultimosCuatro || null,
      mesInicio: cf.mesInicio,
      mesFin: cf.mesFin,
      ingresoId: reg?.ingresoId || null,
      ingresoConcepto: reg?.ingreso?.concepto || null,
      ingresoTipo: reg?.ingreso?.tipo || null,
    };
  }

  if (tipo === 'PRESTAMO') {
    const cuota = await prisma.cuotaPrestamo.findFirst({
      where: { id: dbId, prestamo: { usuarioId: uId } },
      include: {
        prestamo: true,
        ingreso: { select: { id: true, concepto: true, tipo: true } },
      },
    });
    if (!cuota) return null;

    const p = cuota.prestamo;
    const tc = cuota.tipoCambio
      ? Number(cuota.tipoCambio)
      : p.tipoCambio
      ? Number(p.tipoCambio)
      : tcGlobal;
    const { moneda, montoUSD } = parseUsdFallback(
      cuota.monedaOriginal || p.monedaOriginal,
      cuota.montoOriginal !== null && cuota.montoOriginal !== undefined
        ? Number(cuota.montoOriginal)
        : p.montoOriginal !== null && p.montoOriginal !== undefined
        ? Number(p.montoOriginal)
        : null,
      null,
      p.concepto
    );
    const montoNum =
      moneda === 'USD' && montoUSD && montoUSD > 0
        ? Number((montoUSD * tc).toFixed(2))
        : Number(cuota.monto);
    const catMeta = obtenerColorCategoriaBackend('20% Ahorro & Deuda');

    return {
      id: `prestamo-${cuota.id}`,
      dbId: cuota.id,
      prestamoId: p.id,
      tipo: 'PRESTAMO',
      clasificacion: 'PRESTAMO',
      concepto: `${p.banco} - ${p.concepto}`,
      categoria: '20% Ahorro & Deuda',
      categoriaColor: catMeta.color,
      categoriaIcono: catMeta.icono,
      tag: p.concepto,
      monto: montoNum,
      monedaOriginal: moneda,
      montoOriginal: montoUSD,
      tipoCambio: tc,
      periodoPago: cuota.periodo,
      diaVencimiento: p.diaPago,
      estado: cuota.estado,
      fechaPagoReal: cuota.fechaPagoReal ? cuota.fechaPagoReal.toISOString() : null,
      fechaRegistro: p.createdAt.toISOString(),
      cuotaActual: cuota.numeroCuota,
      totalCuotas: p.cuotasTotales,
      cuotasTotales: p.cuotasTotales,
      banco: p.banco,
      montoTotal: Number(p.montoTotal),
      tasaInteresAnual: Number(p.tasaInteresAnual),
      ingresoId: cuota.ingresoId || null,
      ingresoConcepto: cuota.ingreso?.concepto || null,
      ingresoTipo: cuota.ingreso?.tipo || null,
    };
  }

  // TARJETA o DIRECTO (Gasto)
  const g = await prisma.gasto.findFirst({
    where: { id: dbId, usuarioId: uId },
    include: {
      categoria: true,
      tarjeta: true,
      ingreso: { select: { id: true, concepto: true, tipo: true } },
    },
  });
  if (!g) return null;

  const esTarjeta = g.metodoPago === MetodoPago.TARJETA_CREDITO;
  const catNombre = g.categoria?.nombre || 'General';
  const catMeta = obtenerColorCategoriaBackend(catNombre);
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
  const tc = esUSD ? tcGlobal : Number(g.tipoCambio || tcGlobal);
  const montoNum =
    esUSD && montoUSD != null ? Number((montoUSD * tcGlobal).toFixed(2)) : Number(g.monto);

  return {
    id: g.id,
    dbId: g.id,
    tipo: esTarjeta ? 'TARJETA' : 'DIRECTO',
    clasificacion: clasif.clasificacion,
    concepto: g.concepto,
    categoria: catNombre,
    categoriaId: g.categoriaId || null,
    categoriaColor: g.categoria?.color || catMeta.color,
    categoriaIcono: g.categoria?.icono || catMeta.icono,
    tag: g.tag || null,
    monto: montoNum,
    monedaOriginal: esUSD ? 'USD' : 'PEN',
    montoOriginal: montoUSD ? Number(montoUSD.toFixed(2)) : null,
    tipoCambio: tc,
    fechaGasto: g.fechaGasto.toISOString(),
    fechaRegistro: g.createdAt.toISOString(),
    periodoPago: g.periodoPago,
    estado: g.estado,
    fechaPagoReal: g.fechaPagoReal ? g.fechaPagoReal.toISOString() : null,
    notas: g.notas || null,
    metodoPago: g.metodoPago,
    tarjetaId: g.tarjetaId || null,
    tarjetaNombre: g.tarjeta?.nombre || null,
    tarjetaBanco: g.tarjeta?.banco || null,
    tarjetaColor: g.tarjeta?.color || null,
    tarjetaUltimosCuatro: g.tarjeta?.ultimosCuatro || null,
    tarjetaDiaCorte: g.tarjeta?.diaCorte,
    tarjetaDiaPago: g.tarjeta?.diaPago,
    cuotaActual: g.cuotaActual,
    totalCuotas: g.totalCuotas,
    ingresoId: g.ingresoId || null,
    ingresoConcepto: g.ingreso?.concepto || null,
    ingresoTipo: g.ingreso?.tipo || null,
  };
}
