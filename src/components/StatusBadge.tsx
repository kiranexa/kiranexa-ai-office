'use client';

import React from 'react';
import { getStatusMeta, type EmployeeStatus } from '@/lib/status';

interface ChipProps {
  color: string;
  children: React.ReactNode;
}

function Chip({ color, children }: ChipProps) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
      style={{
        borderColor: `${color}40`,
        backgroundColor: `${color}18`,
        color,
      }}
    >
      {children}
    </span>
  );
}

export type StatusBadgeInput = EmployeeStatus | string | null | undefined;

export interface StatusBadgeProps {
  status?: StatusBadgeInput;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const m = getStatusMeta(status);

  return (
    <Chip color={m.color}>
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: m.color }}
      />
      {m.label}
    </Chip>
  );
}

export default StatusBadge;