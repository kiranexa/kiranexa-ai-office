import type { DepartmentId } from '@/types';
import { EMPLOYEE_PROFILES } from './employees';

export interface Department {
  id: DepartmentId;
  name: string;
  description: string;
  color: string;
  members: string[];
}

const BASE: Array<Omit<Department, 'members'>> = [
  { id: 'management', name: 'Management', description: 'Strategi, koordinasi, dan keputusan perusahaan.', color: '#8b5cf6' },
  { id: 'technology', name: 'Technology', description: 'Pengembangan, pengujian, dan infrastruktur.', color: '#06b6d4' },
  { id: 'business', name: 'Business', description: 'Pemasaran, riset bisnis, dan konten.', color: '#f59e0b' },
  { id: 'finance', name: 'Finance', description: 'Keuangan, anggaran, dan pelaporan.', color: '#22c55e' },
  { id: 'support', name: 'Support', description: 'Layanan dan dukungan pelanggan.', color: '#ec4899' },
];

export const DEPARTMENTS: Department[] = BASE.map((d) => ({
  ...d,
  members: EMPLOYEE_PROFILES.filter((p) => p.department === d.id).map((p) => p.id),
}));

export const DEPARTMENT_BY_ID = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d])) as Record<DepartmentId, Department>;
