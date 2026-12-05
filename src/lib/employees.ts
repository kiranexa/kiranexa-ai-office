import type { DepartmentId, Employee, SpriteConfig } from '@/types';
import { WORKSTATIONS } from './office-layout';
import { getEmployeeSkillMd } from './employee-skills';

export interface EmployeeProfile {
  id: string;
  name: string;
  nickname: string;
  position: string;
  department: DepartmentId;
  personality: string[];
  sprite: SpriteConfig;
  accent: string;
  /** Basis skor produktivitas simulasi (0-100). */
  baseProductivity: number;
}

const ACCENT: Record<DepartmentId, string> = {
  management: '#8b5cf6',
  technology: '#06b6d4',
  business: '#f59e0b',
  finance: '#22c55e',
  support: '#ec4899',
};

export const EMPLOYEE_PROFILES: EmployeeProfile[] = [
  {
    id: 'alex',
    name: 'Alexander “Alex”',
    nickname: 'Alex',
    position: 'CEO / AI Manager',
    department: 'management',
    personality: ['Strategic', 'Professional', 'Decisive'],
    sprite: { skin: '#e8b98f', hair: '#2b1d14', shirt: '#1f2a44', pants: '#151a2b', tie: '#b3263e' },
    accent: ACCENT.management,
    baseProductivity: 90,
  },
  {
    id: 'olivia',
    name: 'Olivia',
    nickname: 'Olivia',
    position: 'Executive Assistant',
    department: 'management',
    personality: ['Organized', 'Helpful', 'Detail-oriented'],
    sprite: { skin: '#f1c9a5', hair: '#5a3a22', shirt: '#b8a4e8', pants: '#3a3f58', longHair: true },
    accent: ACCENT.management,
    baseProductivity: 88,
  },
  {
    id: 'ethan',
    name: 'Ethan',
    nickname: 'Ethan',
    position: 'Lead Software Engineer',
    department: 'technology',
    personality: ['Analytical', 'Technical', 'Creative'],
    sprite: { skin: '#d9a47a', hair: '#1a1a1a', shirt: '#2e8b7a', pants: '#2b3245', glasses: true },
    accent: ACCENT.technology,
    baseProductivity: 86,
  },
  {
    id: 'sophia',
    name: 'Sophia',
    nickname: 'Sophia',
    position: 'QA Engineer',
    department: 'technology',
    personality: ['Careful', 'Systematic', 'Critical'],
    sprite: { skin: '#8d5a3b', hair: '#14100e', shirt: '#e9b44c', pants: '#2b3245', longHair: true, glasses: true },
    accent: ACCENT.technology,
    baseProductivity: 84,
  },
  {
    id: 'noah',
    name: 'Noah',
    nickname: 'Noah',
    position: 'DevOps Engineer',
    department: 'technology',
    personality: ['Efficient', 'Disciplined', 'Technical'],
    sprite: { skin: '#f3d0b0', hair: '#c46a2b', shirt: '#4b5563', pants: '#1f2937' },
    accent: ACCENT.technology,
    baseProductivity: 85,
  },
  {
    id: 'isabella',
    name: 'Isabella',
    nickname: 'Isabella',
    position: 'Marketing Manager',
    department: 'business',
    personality: ['Creative', 'Strategic', 'Persuasive'],
    sprite: { skin: '#f0c4a0', hair: '#7a1f3d', shirt: '#d94f7a', pants: '#2d2a40', longHair: true },
    accent: ACCENT.business,
    baseProductivity: 87,
  },
  {
    id: 'lucas',
    name: 'Lucas',
    nickname: 'Lucas',
    position: 'Business Researcher',
    department: 'business',
    personality: ['Curious', 'Analytical', 'Data-driven'],
    sprite: { skin: '#c58c64', hair: '#2d1e12', shirt: '#4a7fd1', pants: '#273044', glasses: true },
    accent: ACCENT.business,
    baseProductivity: 82,
  },
  {
    id: 'emma',
    name: 'Emma',
    nickname: 'Emma',
    position: 'Content Creator',
    department: 'business',
    personality: ['Creative', 'Expressive', 'Communicative'],
    sprite: { skin: '#f5d3bd', hair: '#e8c25a', shirt: '#7bc67e', pants: '#33405a', longHair: true },
    accent: ACCENT.business,
    baseProductivity: 83,
  },
  {
    id: 'james',
    name: 'James',
    nickname: 'James',
    position: 'Finance Officer',
    department: 'finance',
    personality: ['Accurate', 'Careful', 'Logical'],
    sprite: { skin: '#a8734f', hair: '#0f0f0f', shirt: '#e5e7eb', pants: '#374151', tie: '#2563eb' },
    accent: ACCENT.finance,
    baseProductivity: 89,
  },
  {
    id: 'amelia',
    name: 'Amelia',
    nickname: 'Amelia',
    position: 'Customer Support',
    department: 'support',
    personality: ['Friendly', 'Patient', 'Responsive'],
    sprite: { skin: '#e2ac86', hair: '#3b2a20', shirt: '#38bdf8', pants: '#334155', longHair: true, headset: true },
    accent: ACCENT.support,
    baseProductivity: 85,
  },
];

export const EMPLOYEE_IDS: string[] = EMPLOYEE_PROFILES.map((p) => p.id);

export const PROFILE_BY_ID: Record<string, EmployeeProfile> = Object.fromEntries(
  EMPLOYEE_PROFILES.map((p) => [p.id, p]),
);

export function createInitialEmployees(): Employee[] {
  return EMPLOYEE_PROFILES.map((p) => {
    const ws = WORKSTATIONS.find((w) => w.employeeId === p.id);
    return {
      id: p.id,
      name: p.name,
      nickname: p.nickname,
      position: p.position,
      department: p.department,
      personality: p.personality,
      sprite: p.sprite,
      accent: p.accent,
      status: 'idle',
      currentTaskId: null,
      workspacePosition: ws ? { ...ws.seat } : { x: 0, y: 0 },
      productivity: Math.round(p.baseProductivity * 0.7),
      tasksCompleted: 0,
      activityHistory: [],
      skillMd: getEmployeeSkillMd(p.id),
    };
  });
}
