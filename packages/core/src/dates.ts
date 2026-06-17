export type Clock = {
  now(): number;
};

export const systemClock: Clock = {
  now: () => Date.now(),
};

export function createFixedClock(timestampMs: number): Clock {
  return {
    now: () => timestampMs,
  };
}

export function formatDateTime(timestampMs: number, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestampMs));
}
