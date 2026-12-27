'use client';

import React, { useState } from 'react';
import { Pencil, Check, X } from 'lucide-react';

interface DetalleMetricCardProps {
  label: string;
  valueDisplay: string;
  initialInputValue: string;
  isNumber?: boolean;
  step?: string;
  min?: string;
  canEdit?: boolean;
  onSave: (val: string) => Promise<void>;
}

export function DetalleMetricCard({
  label,
  valueDisplay,
  initialInputValue,
  isNumber = true,
  step,
  min,
  canEdit = true,
  onSave,
}: DetalleMetricCardProps) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(initialInputValue);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      await onSave(val);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-2.5 rounded-lg bg-surface-subtle border border-border/70">
      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <span>{label}</span>
        {canEdit && !editing && (
          <button
            type="button"
            onClick={() => {
              setVal(initialInputValue);
              setEditing(true);
            }}
            className="p-0.5 text-muted-foreground hover:text-foreground cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title={`Modificar ${label}`}
          >
            <Pencil className="w-2.5 h-2.5" />
          </button>
        )}
      </div>

      {!editing ? (
        <span className="font-bold text-foreground text-sm mt-0.5 block truncate money-value">
          {valueDisplay}
        </span>
      ) : (
        <div className="flex items-center gap-1 mt-1">
          <input
            type={isNumber ? 'number' : 'text'}
            step={step}
            min={min}
            value={val}
            onChange={(e) => setVal(e.target.value)}
            disabled={saving}
            className="w-full px-1.5 py-0.5 rounded bg-card border border-input text-xs money-value font-bold outline-none focus:ring-2 focus:ring-ring"
            autoFocus
          />
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="btn-primary p-1 rounded"
          >
            <Check className="w-2.5 h-2.5" />
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => setEditing(false)}
            className="p-1 rounded text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="w-2.5 h-2.5" />
          </button>
        </div>
      )}
    </div>
  );
}
