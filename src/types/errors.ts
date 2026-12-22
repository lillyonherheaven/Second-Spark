export type FollowUpErrorCode =
  | "CONFIRMATION_REQUIRED"
  | "NOT_FOUND"
  | "FORBIDDEN"
  | "EVIDENCE_CHANGED"
  | "IN_PROGRESS"
  | "ISSUE_TYPE_INVALID"
  | "VALIDATION"
  | "RATE_LIMITED"
  | "UNCERTAIN"
  | "UPSTREAM";

export type FieldErrors = Record<string, string>;

export interface ResolverError<Code extends string = FollowUpErrorCode> {
  ok: false;
  code: Code;
  message: string;
  fieldErrors?: FieldErrors;
  retryAfterSeconds?: number;
}

export class AppError<Code extends string = FollowUpErrorCode> extends Error {
  constructor(
    readonly code: Code,
    message: string,
    readonly fieldErrors?: FieldErrors,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function serializeError<Code extends string>(error: AppError<Code>): ResolverError<Code> {
  const { code, message, fieldErrors, retryAfterSeconds } = error;
  return {
    ok: false,
    code,
    message,
    ...(fieldErrors !== undefined && { fieldErrors }),
    ...(retryAfterSeconds !== undefined && { retryAfterSeconds }),
  };
}
