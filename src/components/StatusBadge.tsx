import type { EmployeeStatus } from '@/types';
import { STATUS_META } from '@/lib/status';
import { Chip } from './ui';

export function StatusBadge({ status }: { status: EmployeeStatus }) {
  const m = STATUS_META[status];
  return (
    <Chip color={m.color}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: m.color }} />
      {m.label}
    </Chip>
  );
}
