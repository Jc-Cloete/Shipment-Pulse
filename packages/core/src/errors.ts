export const appErrorCodes = {
  validation: "validation",
  authRequired: "auth_required",
  forbidden: "forbidden",
  notFound: "not_found",
  conflict: "conflict",
  unexpected: "unexpected",
} as const;

export type AppErrorCode = (typeof appErrorCodes)[keyof typeof appErrorCodes];

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly safeMessage: string;

  constructor(code: AppErrorCode, safeMessage: string) {
    super(safeMessage);
    this.name = "AppError";
    this.code = code;
    this.safeMessage = safeMessage;
  }
}

export function toSafeErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    return error.safeMessage;
  }

  return "Something went wrong.";
}
