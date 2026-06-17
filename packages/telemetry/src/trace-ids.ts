export type TraceId = `trace_${string}`;
export type SessionId = `session_${string}`;

const traceIdPattern = /^trace_[0-9a-f-]{36}$/u;
const sessionIdPattern = /^session_[0-9a-f-]{36}$/u;

export function createTraceId(): TraceId {
  return `trace_${createUuid()}`;
}

export function createSessionId(): SessionId {
  return `session_${createUuid()}`;
}

export function isTraceId(value: string): value is TraceId {
  return traceIdPattern.test(value);
}

export function isSessionId(value: string): value is SessionId {
  return sessionIdPattern.test(value);
}

function createUuid(): string {
  const runtimeCrypto = globalThis.crypto as { readonly randomUUID?: () => string } | undefined;

  if (runtimeCrypto !== undefined && typeof runtimeCrypto.randomUUID === "function") {
    return runtimeCrypto.randomUUID();
  }

  return "10000000-1000-4000-8000-100000000000".replace(/[018]/gu, (character) => {
    const randomValue = Math.floor(Math.random() * 16);
    return (Number(character) ^ (randomValue & (15 >> (Number(character) / 4)))).toString(16);
  });
}
