'use client';

import React from 'react';

interface DetalleMetodoPagoEditorProps {
  metodoSel: string;
  tarjetaSel: string;
  aplicarFuturos?: boolean;
  savingMetodo: boolean;
  tarjetas: Array<{ id: string; nombre: string; banco: string }>;
  onChangeMetodoSel: (val: string) => void;
  onChangeTarjetaSel: (val: string) => void;
  onChangeAplicarFuturos?: (val: boolean) => void;
  onSave: () => void;
  onCancel: () => void;
  mostrarAplicarFuturos?: boolean;
}

export function DetalleMetodoPagoEditor({
  metodoSel,
  tarjetaSel,
  aplicarFuturos = false,
  savingMetodo,
  tarjetas,
  onChangeMetodoSel,
  onChangeTarjetaSel,
  onChangeAplicarFuturos,
  onSave,
  onCancel,
  mostrarAplicarFuturos = true,
}: DetalleMetodoPagoEditorProps) {
  return (
    <div className="space-y-2.5 pt-1">
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => onChangeMetodoSel('EFECTIVO_DEBITO')}
          className={`py-1.5 px-2 rounded-lg text-center text-xs font-medium border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            metodoSel === 'EFECTIVO_DEBITO'
              ? 'bg-pastel-mint-bg text-pastel-mint-fg border-pastel-mint-border font-semibold'
              : 'bg-surface-subtle border-border text-muted-foreground hover:text-foreground'
          }`}
        >
          Efectivo
        </button>
        <button
          type="button"
          onClick={() => onChangeMetodoSel('TRANSFERENCIA')}
          className={`py-1.5 px-2 rounded-lg text-center text-xs font-medium border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            metodoSel === 'TRANSFERENCIA'
              ? 'bg-pastel-sky-bg text-pastel-sky-fg border-pastel-sky-border font-semibold'
              : 'bg-surface-subtle border-border text-muted-foreground hover:text-foreground'
          }`}
        >
          Transferencia
        </button>
        <button
          type="button"
          onClick={() => onChangeMetodoSel('TARJETA_CREDITO')}
          className={`py-1.5 px-2 rounded-lg text-center text-xs font-medium border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            metodoSel === 'TARJETA_CREDITO'
              ? 'bg-pastel-indigo-bg text-pastel-indigo-fg border-pastel-indigo-border font-semibold'
              : 'bg-surface-subtle border-border text-muted-foreground hover:text-foreground'
          }`}
        >
          Tarjeta
        </button>
      </div>

      {metodoSel === 'TARJETA_CREDITO' && (
        <select
          value={tarjetaSel}
          onChange={(e) => onChangeTarjetaSel(e.target.value)}
          className="w-full px-2.5 py-1.5 rounded-lg bg-surface-subtle/60 border border-input text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
        >
          {tarjetas.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nombre} ({t.banco})
            </option>
          ))}
        </select>
      )}

      {mostrarAplicarFuturos && (
        <label className="flex items-center gap-2 text-[11px] text-muted-foreground cursor-pointer select-none">
          <input
            type="checkbox"
            checked={aplicarFuturos}
            onChange={(e) => onChangeAplicarFuturos?.(e.target.checked)}
            className="rounded border-input text-primary focus:ring-ring"
          />
          <span>Aplicar también a meses futuros</span>
        </label>
      )}

      <div className="flex items-center justify-end gap-1.5 pt-1">
        <button type="button" onClick={onCancel} className="btn-secondary px-2.5 py-1 text-[11px]">
          Cancelar
        </button>
        <button type="button" disabled={savingMetodo} onClick={onSave} className="btn-primary px-3 py-1 text-[11px]">
          {savingMetodo ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </div>
  );
}
