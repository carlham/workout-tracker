/** RFC 9457 problem details as returned by the backend. */
export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  errors?: Record<string, string>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly problem: ProblemDetail | null;

  constructor(status: number, problem: ProblemDetail | null) {
    super(problem?.detail ?? problem?.title ?? `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.problem = problem;
  }

  /** Field name -> message, present on 400 validation errors. */
  get fieldErrors(): Record<string, string> {
    return this.problem?.errors ?? {};
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** A readable message for any thrown value, suitable for showing to the user. */
export function errorMessage(error: unknown): string {
  if (isApiError(error)) {
    const fields = Object.entries(error.fieldErrors);
    if (fields.length > 0) {
      return fields.map(([field, message]) => `${field}: ${message}`).join(". ");
    }
    return error.message;
  }
  if (error instanceof TypeError) {
    return "Could not reach the server. Check your connection and try again.";
  }
  return error instanceof Error ? error.message : "Something went wrong";
}
