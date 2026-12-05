export type EmployeeStatus =
  | "online"
  | "busy"
  | "meeting"
  | "idle"
  | "offline"
  | "working"
  | "break"
  | "away"
  | "active";

export type EmployeeStatusInput = EmployeeStatus | string | null | undefined;

export interface StatusMeta {
  label: string;
  color: string;
  hex: number;
  badgeClass: string;
  dotClass: string;
}

const _STATUS_META_MAP: Record<string, StatusMeta> = {
  online: {
    label: "Online",
    color: "#10b981",
    hex: 0x10b981,
    badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    dotClass: "bg-emerald-500",
  },
  active: {
    label: "Online",
    color: "#10b981",
    hex: 0x10b981,
    badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    dotClass: "bg-emerald-500",
  },
  working: {
    label: "Bekerja",
    color: "#10b981",
    hex: 0x10b981,
    badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    dotClass: "bg-emerald-500",
  },
  busy: {
    label: "Sibuk",
    color: "#f59e0b",
    hex: 0xf59e0b,
    badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    dotClass: "bg-amber-500",
  },
  meeting: {
    label: "Meeting Online",
    color: "#0ea5e9",
    hex: 0x0ea5e9,
    badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
    dotClass: "bg-sky-500",
  },
  idle: {
    label: "Siaga",
    color: "#64748b",
    hex: 0x64748b,
    badgeClass: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
    dotClass: "bg-slate-400",
  },
  break: {
    label: "Istirahat",
    color: "#8b5cf6",
    hex: 0x8b5cf6,
    badgeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
    dotClass: "bg-violet-400",
  },
  away: {
    label: "Keluar Sebentar",
    color: "#f59e0b",
    hex: 0xf59e0b,
    badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    dotClass: "bg-amber-400",
  },
  offline: {
    label: "Offline",
    color: "#ef4444",
    hex: 0xef4444,
    badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
    dotClass: "bg-rose-500",
  },
};

export function getStatusMeta(status?: string | null): StatusMeta {
  if (!status || typeof status !== "string") return _STATUS_META_MAP.online;
  const trimmed = status.trim();
  if (!trimmed) return _STATUS_META_MAP.online;
  const normalized = trimmed.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(_STATUS_META_MAP, normalized)) {
    return _STATUS_META_MAP[normalized];
  }
  return {
    label: trimmed,
    color: _STATUS_META_MAP.online.color,
    hex: _STATUS_META_MAP.online.hex,
    badgeClass: _STATUS_META_MAP.online.badgeClass,
    dotClass: _STATUS_META_MAP.online.dotClass,
  };
}

export function getStatusLabel(status?: string | null): string {
  return getStatusMeta(status).label;
}

export const STATUS_META: Record<string, StatusMeta> = new Proxy(_STATUS_META_MAP, {
  get(target, prop, receiver) {
    if (typeof prop === "string") {
      if (Object.prototype.hasOwnProperty.call(target, prop)) {
        return Reflect.get(target, prop, receiver);
      }
      return getStatusMeta(prop);
    }
    return Reflect.get(target, prop, receiver);
  },
  has(target, prop) {
    if (typeof prop === "string") {
      return true;
    }
    return Reflect.has(target, prop);
  },
});

export const STATUS_LABEL: Record<string, string> = new Proxy(
  Object.fromEntries(Object.entries(_STATUS_META_MAP).map(([k, v]) => [k, v.label])),
  {
    get(target, prop, receiver) {
      if (typeof prop === "string") {
        if (Object.prototype.hasOwnProperty.call(target, prop)) {
          return Reflect.get(target, prop, receiver);
        }
        return getStatusLabel(prop);
      }
      return Reflect.get(target, prop, receiver);
    },
  }
);

export const STATUS_BADGE_CLASS: Record<string, string> = new Proxy(
  Object.fromEntries(Object.entries(_STATUS_META_MAP).map(([k, v]) => [k, v.badgeClass])),
  {
    get(target, prop, receiver) {
      if (typeof prop === "string") {
        if (Object.prototype.hasOwnProperty.call(target, prop)) {
          return Reflect.get(target, prop, receiver);
        }
        return getStatusMeta(prop).badgeClass;
      }
      return Reflect.get(target, prop, receiver);
    },
  }
);