'use client';

import React, { useState } from 'react';
import { AlertCircle, RefreshCw, LogIn, Inbox } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';

interface DashboardStateFallbacksProps {
  tipo: 'NO_AUTH' | 'ERROR' | 'VACIO';
  mensajeError?: string | null;
  onReintentar?: () => void;
}

export function DashboardStateFallbacks({
  tipo,
  mensajeError,
  onReintentar,
}: DashboardStateFallbacksProps) {
  const [saliendo, setSaliendo] = useState(false);

  const handleIrALogin = async () => {
    setSaliendo(true);
    try {
      await fetch('/api/usuarios/logout', { method: 'POST' });
    } catch {
      // continuar a login de todas formas
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('finanzapp_usuario_id');
      window.location.href = '/login';
    }
  };

  if (tipo === 'NO_AUTH') {
    return (
      <EmptyState
        icon={<LogIn className="w-5 h-5" />}
        tone="indigo"
        title="Sesión no iniciada"
        description="Debes iniciar sesión con tu cuenta para acceder a tu información financiera."
        className="max-w-md mx-auto my-12 animate-in fade-in"
        action={
          <button
            type="button"
            disabled={saliendo}
            onClick={handleIrALogin}
            className="btn-primary px-4 py-2.5"
          >
            <span>{saliendo ? 'Limpiando sesión...' : 'Ir a Iniciar Sesión'}</span>
          </button>
        }
      />
    );
  }

  if (tipo === 'ERROR') {
    return (
      <EmptyState
        icon={<AlertCircle className="w-5 h-5" />}
        tone="rose"
        title="Error de conexión"
        description={
          mensajeError || 'No se pudo conectar con el servidor o cargar los datos financieros.'
        }
        className="max-w-md mx-auto my-12 border-pastel-rose-border animate-in fade-in"
        action={
          onReintentar ? (
            <button
              type="button"
              onClick={onReintentar}
              className="btn-primary px-4 py-2.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reintentar carga</span>
            </button>
          ) : undefined
        }
      />
    );
  }

  return (
    <EmptyState
      icon={<Inbox className="w-5 h-5" />}
      tone="neutral"
      title="Sin registros en el periodo"
      description="No se encontraron datos para este mes."
      className="max-w-md mx-auto my-8"
    />
  );
}
