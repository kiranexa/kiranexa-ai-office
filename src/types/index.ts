export type DepartmentId = 'management' | 'technology' | 'business' | 'finance' | 'support';

export type RoomId =
  | 'ceo'
  | 'dev'
  | 'marketing'
  | 'finance'
  | 'support'
  | 'meeting'
  | 'lounge'
  | 'reception';

export type EmployeeStatus =
  | 'idle'
  | 'walking'
  | 'working'
  | 'thinking'
  | 'meeting'
  | 'coffee_break'
  | 'celebrating';

export type Direction = 'down' | 'up' | 'left' | 'right';

export interface Point {
  x: number;
  y: number;
}

export interface SpriteConfig {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  longHair?: boolean;
  glasses?: boolean;
  tie?: string;
  headset?: boolean;
}

export interface ActivityEntry {
  id: string;
  time: number;
  text: string;
}

export interface Employee {
  id: string;
  name: string;
  nickname: string;
  position: string;
  department: DepartmentId;
  personality: string[];
  sprite: SpriteConfig;
  accent: string;
  status: EmployeeStatus;
  currentTaskId: string | null;
  workspacePosition: Point;
  productivity: number;
  tasksCompleted: number;
  activityHistory: ActivityEntry[];
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'queued' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  priority: TaskPriority;
  /** Format YYYY-MM-DD atau null */
  deadline: string | null;
  status: TaskStatus;
  /** Durasi simulasi total (ms, waktu simulasi) */
  durationMs: number;
  /** Progress simulasi (ms, waktu simulasi) */
  elapsedMs: number;
  createdAt: number;
  startedAt: number | null;
  completedAt: number | null;
}

export type LogKind = 'task' | 'meeting' | 'break' | 'system';

export interface LogEntry {
  id: string;
  time: number;
  empId: string | null;
  text: string;
  kind: LogKind;
}

export type ThemeMode = 'dark' | 'light';
export type SimSpeed = 1 | 2 | 4;

export interface Settings {
  companyName: string;
  soundEnabled: boolean;
  theme: ThemeMode;
  speed: SimSpeed;
}
