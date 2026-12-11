import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getDetalleItemPlanilla } from '@/lib/finanzas/planilla-detalle';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const TIPOS_VALIDOS = new Set(['FIJO', 'PRESTAMO', 'TARJETA', 'DIRECTO']);

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        { error: 'No autorizado. Debes iniciar sesión.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get('tipo') || '';
    const dbId = searchParams.get('dbId') || '';
    const periodo = searchParams.get('periodo');

    if (!TIPOS_VALIDOS.has(tipo) || !dbId) {
      return NextResponse.json(
        { error: 'Parámetros tipo y dbId son requeridos.' },
        { status: 400 }
      );
    }

    const detalle = await getDetalleItemPlanilla({
      usuario: user,
      tipo: tipo as 'FIJO' | 'PRESTAMO' | 'TARJETA' | 'DIRECTO',
      dbId,
      periodo,
    });

    if (!detalle) {
      return NextResponse.json(
        { error: 'Registro no encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(detalle);
  } catch (error: any) {
    console.error('Error en GET /api/finanzas/detalle:', error);
    return NextResponse.json(
      { error: error?.message || 'Error al obtener el detalle del registro' },
      { status: 500 }
    );
  }
}
