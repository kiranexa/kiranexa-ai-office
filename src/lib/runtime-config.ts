export interface AiRuntimeConfig {
  endpointUrl: string;
  bearerToken: string;
  anonKey: string;
  defaultModel: string;
  employeeModels: Record<string, string>;
  ownerPasscode: string;
  timezone: string;
}

const STORAGE_KEY = "kiranexa_ai_office_runtime_config_v1";

export const DEFAULT_RUNTIME_CONFIG: AiRuntimeConfig = {
  endpointUrl: "",
  bearerToken: "",
  anonKey: "",
  defaultModel: "gemini-3.5-flash-lite",
  employeeModels: {
    alex: "gemini-3.5-flash-lite",
    olivia: "gemini-3.5-flash-lite",
    lucas: "gemini-3.5-flash-lite",
  },
  ownerPasscode: "",
  timezone: "Asia/Jakarta",
};

export function loadRuntimeConfig(): AiRuntimeConfig {
  if (typeof window === "undefined") {
    return { ...DEFAULT_RUNTIME_CONFIG, employeeModels: { ...DEFAULT_RUNTIME_CONFIG.employeeModels } };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_RUNTIME_CONFIG, employeeModels: { ...DEFAULT_RUNTIME_CONFIG.employeeModels } };
    }
    const parsed = JSON.parse(raw) as Partial<AiRuntimeConfig>;
    return {
      endpointUrl: typeof parsed.endpointUrl === "string" ? parsed.endpointUrl : DEFAULT_RUNTIME_CONFIG.endpointUrl,
      bearerToken: typeof parsed.bearerToken === "string" ? parsed.bearerToken : DEFAULT_RUNTIME_CONFIG.bearerToken,
      anonKey: typeof parsed.anonKey === "string" ? parsed.anonKey : DEFAULT_RUNTIME_CONFIG.anonKey,
      defaultModel:
        typeof parsed.defaultModel === "string" && parsed.defaultModel.trim()
          ? parsed.defaultModel
          : DEFAULT_RUNTIME_CONFIG.defaultModel,
      employeeModels: {
        ...DEFAULT_RUNTIME_CONFIG.employeeModels,
        ...(parsed.employeeModels && typeof parsed.employeeModels === "object" ? parsed.employeeModels : {}),
      },
      ownerPasscode: typeof parsed.ownerPasscode === "string" ? parsed.ownerPasscode : DEFAULT_RUNTIME_CONFIG.ownerPasscode,
      timezone:
        typeof parsed.timezone === "string" && parsed.timezone.trim()
          ? parsed.timezone
          : DEFAULT_RUNTIME_CONFIG.timezone,
    };
  } catch {
    return { ...DEFAULT_RUNTIME_CONFIG, employeeModels: { ...DEFAULT_RUNTIME_CONFIG.employeeModels } };
  }
}

export function saveRuntimeConfig(config: AiRuntimeConfig): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
