import type { EmployeeStatus } from '@/types';

export interface StatusMeta {
  label: string;
  color: string;
  hex: number;
}

export const STATUS_META: Record<EmployeeStatus, StatusMeta> = {
  idle: { label: 'Idle', color: '#94a3b8', hex: 0x94a3b8 },
  walking: { label: 'Berjalan', color: '#38bdf8', hex: 0x38bdf8 },
  working: { label: 'Bekerja', color: '#22c55e', hex: 0x22c55e },
  thinking: { label: 'Berpikir', color: '#f59e0b', hex: 0xf59e0b },
  meeting: { label: 'Meeting', color: '#a78bfa', hex: 0xa78bfa },
  coffee_break: { label: 'Ngopi', color: '#fb923c', hex: 0xfb923c },
  celebrating: { label: 'Selesai!', color: '#f472b6', hex: 0xf472b6 },
};
