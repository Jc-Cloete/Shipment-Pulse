const preferences = new Map<string, string>();

export function getPreference(key: string): string | null {
  return preferences.get(key) ?? null;
}

export function setPreference(key: string, value: string): void {
  preferences.set(key, value);
}
