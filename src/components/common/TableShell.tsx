import React from 'react';
import { cn } from '@/lib/utils';

interface TableShellProps {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function TableShell({ header, footer, children, className }: TableShellProps) {
  return (
    <div
      className={cn(
        'bg-card border border-border/80 rounded-2xl overflow-hidden shadow-xs',
        className
      )}
    >
      {header && (
        <div className="px-4 sm:px-5 py-3.5 border-b border-border/70 bg-surface-subtle/60">
          {header}
        </div>
      )}
      {children}
      {footer && (
        <div className="px-4 sm:px-5 py-2.5 border-t border-border/70 bg-surface-subtle/60 text-xs tabular-nums">
          {footer}
        </div>
      )}
    </div>
  );
}
