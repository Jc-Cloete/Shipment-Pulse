import { themeModes, type ThemeMode } from "@starter/tokens";

export type WebStorageKey = "themePreference" | "dismissedLocalHints" | "localAuthUserId";

type WebStorageValueByKey = {
  readonly themePreference: ThemeMode;
  readonly dismissedLocalHints: readonly string[];
  readonly localAuthUserId: string;
};

export const webStorage = {
  read<Key extends WebStorageKey>(key: Key): WebStorageValueByKey[Key] | null {
    const rawValue = window.localStorage.getItem(storageKey(key));

    if (rawValue === null) {
      return null;
    }

    return parseStorageValue(key, rawValue);
  },
  write<Key extends WebStorageKey>(key: Key, value: WebStorageValueByKey[Key]): void {
    window.localStorage.setItem(storageKey(key), JSON.stringify(value));
  },
  remove(key: WebStorageKey): void {
    window.localStorage.removeItem(storageKey(key));
  },
};

function storageKey(key: WebStorageKey): string {
  return `shipment-pulse:${key}`;
}

function parseStorageValue<Key extends WebStorageKey>(
  key: Key,
  rawValue: string,
): WebStorageValueByKey[Key] | null {
  try {
    const parsedValue = JSON.parse(rawValue) as unknown;

    if (key === "themePreference" && isThemeMode(parsedValue)) {
      return parsedValue as WebStorageValueByKey[Key];
    }

    if (key === "dismissedLocalHints" && isStringArray(parsedValue)) {
      return parsedValue as WebStorageValueByKey[Key];
    }

    if (key === "localAuthUserId" && typeof parsedValue === "string") {
      return parsedValue as WebStorageValueByKey[Key];
    }
  } catch {
    return null;
  }

  return null;
}

function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === "string" && themeModes.includes(value as ThemeMode);
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}
