'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useFinanzas } from '@/context/FinanzasContext';
import { User, ChevronDown, LogOut, Settings, UserCheck } from 'lucide-react';
import Image from 'next/image';

interface UserMenuProps {
  compact?: boolean;
  popoverPosition?: 'top' | 'bottom';
}

export function UserMenu({ compact = false, popoverPosition = 'bottom' }: UserMenuProps) {
  const { usuarioActual, cerrarSesion } = useFinanzas();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!usuarioActual) {
    return (
      <Link
        href="/login"
        title="Iniciar sesión"
        className={`flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-95 transition shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          compact ? 'w-9 h-9' : 'px-2.5 py-1.5'
        }`}
      >
        <User className="w-3.5 h-3.5 shrink-0" />
        {!compact && <span>Iniciar sesión</span>}
      </Link>
    );
  }

  const isImageAvatar = Boolean(
    usuarioActual.avatar &&
      (usuarioActual.avatar.startsWith('http://') || usuarioActual.avatar.startsWith('https://'))
  );

  const popoverClasses =
    popoverPosition === 'top' ? 'bottom-full left-0 mb-2' : 'top-full right-0 mt-2';

  const avatarBg = usuarioActual.color || 'var(--primary)';

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`flex items-center rounded-xl border border-border/80 bg-card hover:bg-muted/70 hover:border-border transition active:scale-98 shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          compact ? 'p-1 justify-center' : 'gap-2 p-1 pl-1.5 pr-2'
        }`}
        title={usuarioActual.nombre}
        aria-label="Menú de usuario"
      >
        {isImageAvatar ? (
          <div className="w-6 h-6 rounded-lg overflow-hidden border border-primary/30 shrink-0">
            <Image
              src={usuarioActual.avatar!}
              alt={usuarioActual.nombre}
              width={24}
              height={24}
              className="w-full h-full object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-[11px] font-bold shadow-xs shrink-0"
            style={{ backgroundColor: avatarBg }}
          >
            <User className="w-3.5 h-3.5" />
          </div>
        )}

        {!compact && (
          <>
            <span className="text-xs font-semibold text-foreground tracking-tight truncate max-w-[92px]">
              {usuarioActual.nombre}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 ${
                open ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Opciones de cuenta"
          className={`absolute ${popoverClasses} w-56 bg-popover border border-border rounded-2xl p-1.5 shadow-xl z-50 animate-in fade-in zoom-in-95 space-y-1`}
        >
          <div className="p-2.5 rounded-xl bg-surface-subtle border border-border/60">
            <span className="text-[10px] font-medium text-muted-foreground block">
              Cuenta Conectada
            </span>
            <div className="flex items-center justify-between mt-0.5">
              <span className="font-bold text-sm text-foreground truncate max-w-[170px]">
                {usuarioActual.nombre}
              </span>
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: avatarBg }}
                aria-hidden="true"
              />
            </div>
            {usuarioActual.email && (
              <span className="text-[10px] text-muted-foreground block mt-0.5 truncate max-w-[180px]">
                {usuarioActual.email}
              </span>
            )}
          </div>

          <Link
            href="/perfil"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-2 p-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <UserCheck className="w-3.5 h-3.5 text-primary" />
            <span>Mi Perfil Financiero</span>
          </Link>

          <Link
            href="/configuracion"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-2 p-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Settings className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Configuración General</span>
          </Link>

          <div className="h-px bg-border/80 my-1" role="separator" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              cerrarSesion();
              setOpen(false);
            }}
            className="w-full flex items-center gap-2 p-2 rounded-xl text-xs font-semibold text-pastel-rose-fg hover:bg-pastel-rose-bg transition text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      )}
    </div>
  );
}
