import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, createDatabaseSession, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const usuario = await getAuthenticatedUser(request);

    if (!usuario) {
      const response = NextResponse.json(
        { authenticated: false, usuario: null, message: 'No hay sesión activa' },
        { status: 401 }
      );
      // Limpiar cookie huérfana/inválida si existía para evitar bucle con middleware en /login
      if (request.cookies.get(SESSION_COOKIE_NAME)?.value) {
        response.cookies.set({
          name: SESSION_COOKIE_NAME,
          value: '',
          path: '/',
          maxAge: 0,
          httpOnly: true,
          sameSite: 'lax',
        });
      }
      if (request.cookies.get('finanzapp_usuario_id')?.value) {
        response.cookies.set({
          name: 'finanzapp_usuario_id',
          value: '',
          path: '/',
          maxAge: 0,
          sameSite: 'lax',
        });
      }
      return response;
    }

    const response = NextResponse.json({
      authenticated: true,
      usuario,
    });

    // Si no tenía cookie criptográfica activa, emitirla automáticamente
    const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie && usuario.id) {
      const { cookieOptions } = await createDatabaseSession(usuario.id, {
        userAgent: request.headers.get('user-agent') || undefined,
        ipAddress: request.headers.get('x-forwarded-for') || undefined,
      });
      response.cookies.set(cookieOptions);
      response.cookies.set({
        name: 'finanzapp_usuario_id',
        value: usuario.id,
        path: '/',
        maxAge: 30 * 24 * 60 * 60,
        sameSite: 'lax',
      });
    }

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


