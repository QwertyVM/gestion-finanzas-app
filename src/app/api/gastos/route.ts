import { NextRequest, NextResponse } from 'next/server';
import { registrarNuevoGasto } from '@/lib/finanzas-service';
import { calcularPeriodoFacturacion, calcularCuotasPeriodos } from '@/lib/billing-cycles';
import prisma from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const periodo = searchParams.get('periodo');

    const where: any = { usuarioId: user.id };
    if (periodo) {
      where.periodoPago = periodo;
    }

    const gastos = await prisma.gasto.findMany({
      where,
      include: {
        categoria: true,
        tarjeta: true,
        ingreso: {
          select: { id: true, concepto: true, tipo: true },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { fechaGasto: 'desc' }],
    });

    const gastosFormateados = gastos.map((g) => ({
      ...g,
      fechaRegistro: g.createdAt.toISOString(),
    }));

    return NextResponse.json(gastosFormateados);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await request.json();

    const result = await registrarNuevoGasto({
      usuarioId: user.id,
      concepto: body.concepto,
      monto: parseFloat(body.monto),
      monedaOriginal: body.monedaOriginal || 'PEN',
      montoOriginal: body.montoOriginal ? parseFloat(body.montoOriginal) : undefined,
      tipoCambio: body.tipoCambio ? parseFloat(body.tipoCambio) : 4.00,
      fechaGasto: body.fechaGasto || new Date(),
      metodoPago: body.metodoPago,
      tarjetaId: body.tarjetaId,
      totalCuotas: body.totalCuotas ? parseInt(body.totalCuotas, 10) : 1,
      categoriaId: body.categoriaId || undefined,
      tag: body.tag || undefined,
      ingresoId: body.ingresoId || undefined,
      estado: body.estado,
      notas: body.notas,
    });

    return NextResponse.json({ success: true, count: result.length, data: result });
  } catch (error: any) {
    console.error('Error al registrar gasto:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const {
      id,
      monto,
      monedaOriginal,
      montoOriginal,
      tipoCambio,
      concepto,
      estado,
      notas,
      clasificacion,
      metodoPago,
      tarjetaId,
      periodoPago,
      categoriaId,
      tag,
      ingresoId,
      actualizarSerie,
      fechaGasto,
    } = await request.json();

    const gastoActual = await prisma.gasto.findFirst({
      where: { id, usuarioId: user.id },
    });
    if (!gastoActual) {
      return NextResponse.json({ error: 'Gasto no encontrado' }, { status: 404 });
    }

    const updateData: any = {};
    if (monto !== undefined) updateData.monto = parseFloat(monto);
    if (monedaOriginal !== undefined) updateData.monedaOriginal = monedaOriginal;
    if (montoOriginal !== undefined) {
      updateData.montoOriginal = montoOriginal === null ? null : parseFloat(montoOriginal);
    }
    if (tipoCambio !== undefined) updateData.tipoCambio = parseFloat(tipoCambio);
    if (concepto !== undefined) {
      const tieneCuotas = (gastoActual.totalCuotas && gastoActual.totalCuotas > 1) || !!gastoActual.gastoPadreId;
      if (tieneCuotas && actualizarSerie !== false) {
        const baseConcepto = concepto.replace(/\s*\(Cuota\s+\d+\/\d+\)/i, '').trim();
        const pId = gastoActual.gastoPadreId || gastoActual.id;
        const cuotasSerie = await prisma.gasto.findMany({
          where: {
            usuarioId: user.id,
            OR: [{ id: pId }, { gastoPadreId: pId }],
          },
        });
        for (const c of cuotasSerie) {
          const nombreCuota = `${baseConcepto} (Cuota ${c.cuotaActual}/${c.totalCuotas})`;
          await prisma.gasto.update({
            where: { id: c.id },
            data: { concepto: nombreCuota },
          });
        }
        updateData.concepto = `${baseConcepto} (Cuota ${gastoActual.cuotaActual}/${gastoActual.totalCuotas})`;
      } else {
        updateData.concepto = concepto;
      }
    }
    if (estado !== undefined) {
      updateData.estado = estado;
      updateData.fechaPagoReal = (estado === 'PAGADO' || estado === 'ADELANTADO') ? new Date() : null;
    }
    if (notas !== undefined) updateData.notas = notas;
    if (clasificacion !== undefined) {
      updateData.clasificacion = clasificacion;
    }
    if (categoriaId !== undefined) {
      updateData.categoriaId = categoriaId || null;
      if (actualizarSerie) {
        const pId = gastoActual.gastoPadreId || gastoActual.id;
        await prisma.gasto.updateMany({
          where: {
            usuarioId: user.id,
            OR: [{ id: pId }, { gastoPadreId: pId }],
          },
          data: { categoriaId: categoriaId || null },
        });
      }
    }

    if (tag !== undefined) {
      updateData.tag = tag ? tag.trim() : null;
      if (actualizarSerie) {
        const pId = gastoActual.gastoPadreId || gastoActual.id;
        await prisma.gasto.updateMany({
          where: {
            usuarioId: user.id,
            OR: [{ id: pId }, { gastoPadreId: pId }],
          },
          data: { tag: tag ? tag.trim() : null },
        });
      }
    }

    if (ingresoId !== undefined) {
      updateData.ingresoId = ingresoId || null;
    }

    if (metodoPago !== undefined) {
      updateData.metodoPago = metodoPago;
      const gasto = gastoActual;

      if (metodoPago === 'TARJETA_CREDITO') {
        const tId = tarjetaId !== undefined ? tarjetaId : gasto?.tarjetaId;
        updateData.tarjetaId = tId || null;
        if (gasto && tId) {
          const tarjeta = await prisma.tarjetaCredito.findUnique({ where: { id: tId } });
          if (tarjeta) {
            const calculo = calcularPeriodoFacturacion(
              gasto.fechaGasto,
              tarjeta.diaCorte || 10,
              tarjeta.diaPago || 30
            );
            updateData.periodoPago = calculo.periodoPago;
          }
        }
      } else {
        updateData.tarjetaId = null;
        if (gasto) {
          const fg = new Date(gasto.fechaGasto);
          const anio = fg.getFullYear();
          const mes = String(fg.getMonth() + 1).padStart(2, '0');
          updateData.periodoPago = `${anio}-${mes}`;
        }
      }
    } else if (tarjetaId !== undefined) {
      updateData.tarjetaId = tarjetaId || null;
      if (tarjetaId) {
        updateData.metodoPago = 'TARJETA_CREDITO';
        const gasto = gastoActual;
        if (gasto) {
          const tarjeta = await prisma.tarjetaCredito.findUnique({ where: { id: tarjetaId } });
          if (tarjeta) {
            const calculo = calcularPeriodoFacturacion(
              gasto.fechaGasto,
              tarjeta.diaCorte || 10,
              tarjeta.diaPago || 30
            );
            updateData.periodoPago = calculo.periodoPago;
          }
        }
      }
    }

    if (fechaGasto !== undefined) {
      const nuevaFecha = new Date(fechaGasto);
      updateData.fechaGasto = nuevaFecha;

      if (periodoPago === undefined && metodoPago === undefined && tarjetaId === undefined) {
        if (gastoActual.metodoPago === 'TARJETA_CREDITO' && gastoActual.tarjetaId) {
          const tarjeta = await prisma.tarjetaCredito.findUnique({ where: { id: gastoActual.tarjetaId } });
          if (tarjeta) {
            const calculo = calcularPeriodoFacturacion(
              nuevaFecha,
              tarjeta.diaCorte || 10,
              tarjeta.diaPago || 30
            );
            updateData.periodoPago = calculo.periodoPago;
          }
        } else {
          const anio = nuevaFecha.getFullYear();
          const mes = String(nuevaFecha.getMonth() + 1).padStart(2, '0');
          updateData.periodoPago = `${anio}-${mes}`;
        }
      }
    }

    if (periodoPago !== undefined) {
      updateData.periodoPago = periodoPago;
    }

    // Si tiene cuotas y se actualiza la fecha o periodo para toda la serie
    const tieneCuotas = (gastoActual.totalCuotas && gastoActual.totalCuotas > 1) || !!gastoActual.gastoPadreId;
    if (tieneCuotas && actualizarSerie !== false && (updateData.periodoPago || updateData.fechaGasto)) {
      const pId = gastoActual.gastoPadreId || gastoActual.id;
      const cuotasSerie = await prisma.gasto.findMany({
        where: {
          usuarioId: user.id,
          OR: [{ id: pId }, { gastoPadreId: pId }],
        },
        orderBy: { cuotaActual: 'asc' },
      });

      if (cuotasSerie.length > 1) {
        const periodoBase = updateData.periodoPago || gastoActual.periodoPago;
        const cuotaOffset = (gastoActual.cuotaActual || 1) - 1;
        const [anioStr, mesStr] = periodoBase.split('-');
        const baseDate = new Date(parseInt(anioStr, 10), parseInt(mesStr, 10) - 1 - cuotaOffset, 1);
        const periodoCuota1 = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}`;
        const periodosNuevos = calcularCuotasPeriodos(periodoCuota1, cuotasSerie.length);

        for (let i = 0; i < cuotasSerie.length; i++) {
          const c = cuotasSerie[i];
          const cUpdate: any = {};
          if (updateData.fechaGasto) cUpdate.fechaGasto = updateData.fechaGasto;
          if (periodosNuevos[i]) cUpdate.periodoPago = periodosNuevos[i];
          await prisma.gasto.update({
            where: { id: c.id },
            data: cUpdate,
          });
        }
      }
    }

    // Si tiene cuotas y se actualiza la moneda o monto original para toda la serie
    if (tieneCuotas && actualizarSerie !== false && (monedaOriginal !== undefined || montoOriginal !== undefined || tipoCambio !== undefined)) {
      const pId = gastoActual.gastoPadreId || gastoActual.id;
      const cuotasSerie = await prisma.gasto.findMany({
        where: {
          usuarioId: user.id,
          OR: [{ id: pId }, { gastoPadreId: pId }],
        },
      });
      for (const c of cuotasSerie) {
        const cUpdate: any = {};
        if (monedaOriginal !== undefined) cUpdate.monedaOriginal = monedaOriginal;
        if (tipoCambio !== undefined) cUpdate.tipoCambio = parseFloat(tipoCambio);
        if (montoOriginal !== undefined) {
          cUpdate.montoOriginal = montoOriginal === null ? null : parseFloat(montoOriginal);
        }
        await prisma.gasto.update({
          where: { id: c.id },
          data: cUpdate,
        });
      }
    }

    const res = await prisma.gasto.updateMany({
      where: { id, usuarioId: user.id },
      data: updateData,
    });
    return NextResponse.json({
      success: true,
      count: res.count,
      periodoPago: updateData.periodoPago || gastoActual.periodoPago,
      fechaGasto: updateData.fechaGasto || gastoActual.fechaGasto,
      monedaOriginal: updateData.monedaOriginal !== undefined ? updateData.monedaOriginal : gastoActual.monedaOriginal,
      montoOriginal: updateData.montoOriginal !== undefined ? updateData.montoOriginal : gastoActual.montoOriginal,
      tipoCambio: updateData.tipoCambio !== undefined ? updateData.tipoCambio : gastoActual.tipoCambio,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  return PATCH(request);
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const eliminarSerie = searchParams.get('eliminarSerie') === 'true' || searchParams.get('todo') === 'true';

    if (!id) {
      return NextResponse.json({ error: 'ID es requerido' }, { status: 400 });
    }

    if (eliminarSerie) {
      const gasto = await prisma.gasto.findUnique({ where: { id } });
      if (!gasto || gasto.usuarioId !== user.id) {
        return NextResponse.json({ error: 'Gasto no encontrado' }, { status: 404 });
      }

      const padreId = gasto.gastoPadreId || gasto.id;
      const baseConcepto = gasto.concepto.replace(/\s*\(Cuota\s+\d+\/\d+\)/i, '').trim();

      const res = await prisma.gasto.deleteMany({
        where: {
          usuarioId: user.id,
          OR: [
            { id: padreId },
            { gastoPadreId: padreId },
            ...(gasto.tarjetaId
              ? [{ tarjetaId: gasto.tarjetaId, concepto: { startsWith: baseConcepto } }]
              : []),
          ],
        },
      });

      return NextResponse.json({ success: true, count: res.count, concepto: baseConcepto });
    }

    const res = await prisma.gasto.deleteMany({
      where: { id, usuarioId: user.id },
    });

    return NextResponse.json({ success: true, count: res.count });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
