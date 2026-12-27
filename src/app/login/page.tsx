'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTheme } from 'next-themes';
import { GoogleSignInButton } from '@/components/login/GoogleSignInButton';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { Wallet, ShieldCheck, Sparkles, Lock, AlertCircle, Loader2, Sun, Moon } from 'lucide-react';

const ERROR_MESSAGES: Record<string, string> = {
  google_config_missing:
    'Google OAuth aún no está configurado. Agrega GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en el archivo .env.',
  google_cancelled: 'Inicio de sesión con Google cancelado.',
  google_no_code: 'No se recibió el código de autorización de Google.',
  google_token_exchange_failed: 'Error al verificar credenciales con Google.',
  google_userinfo_failed: 'No se pudo obtener el perfil de Google.',
  user_not_found: 'No se pudo inicializar la sesión para esta cuenta.',
  google_auth_exception: 'Ocurrió un error inesperado al conectar con Google.',
};

function LoginContent() {
  const searchParams = useSearchParams();
  const { resolvedTheme, setTheme } = useTheme();
  const fromPath = searchParams.get('from') || '/';
  const errorParam = searchParams.get('error');
  const oauthError = errorParam
    ? ERROR_MESSAGES[errorParam] || 'Error en la autenticación con Google.'
    : null;

  return (
    <div className="relative min-h-[85vh] w-full flex items-center justify-center p-4">
      <button
        type="button"
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        className="btn-secondary fixed top-4 right-4 w-9 h-9 p-0"
        title="Cambiar tema claro/oscuro"
        aria-label="Cambiar tema"
      >
        <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="w-4 h-4 absolute rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </button>

      <SurfaceCard padding="lg" className="w-full max-w-sm rounded-3xl shadow-xl space-y-6">
        <div className="text-center space-y-2.5">
          <div className="inline-flex p-3 rounded-2xl bg-pastel-indigo-bg text-pastel-indigo-fg border border-pastel-indigo-border shadow-xs mb-1">
            <Wallet className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            FinanzApp
          </h1>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-xs mx-auto">
            Control de gastos, proyección de ahorros y gestión inteligente de tus finanzas personales.
          </p>
        </div>

        {oauthError && (
          <div className="p-3 rounded-2xl bg-pastel-amber-bg border border-pastel-amber-border text-pastel-amber-fg text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold block mb-0.5">Aviso de Acceso</span>
              <span>{oauthError}</span>
            </div>
          </div>
        )}

        <div className="space-y-3 pt-1">
          <GoogleSignInButton
            from={fromPath}
            label="Continuar con Google"
            className="py-3 text-sm shadow-sm hover:shadow-md"
          />

          <div className="p-3.5 rounded-2xl bg-surface-subtle border border-border/70 space-y-2 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-pastel-mint-fg shrink-0" />
              <span>Acceso seguro y cifrado con Google OAuth</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-pastel-indigo-fg shrink-0" />
              <span>Instancia automática para nuevas cuentas</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-pastel-sky-fg shrink-0" />
              <span>Aislamiento estricto de registros personales</span>
            </div>
          </div>
        </div>

        <div className="pt-1 text-center">
          <span className="text-[10px] text-muted-foreground">
            Al continuar, accedes a tu espacio financiero personal cifrado.
          </span>
        </div>
      </SurfaceCard>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[85vh] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
