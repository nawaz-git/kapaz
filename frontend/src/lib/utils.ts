import type { ApiError, ApiErrorCode } from "./types";

const fallbackMessages: Record<ApiErrorCode, string> = {
  VALIDATION_ERROR: "Please check the details and try again.",
  UNAUTHORIZED: "Please sign in to continue.",
  FORBIDDEN: "You do not have permission to do that.",
  NOT_FOUND: "We could not find that item.",
  DUPLICATE_PHONE: "An account with this phone number already exists.",
  STOCK_LIMIT: "That quantity is not available.",
  SERVER_ERROR: "Something went wrong on our side. Please try again.",
  NETWORK_ERROR: "Could not reach the Kapaz server. Please try again.",
  UNKNOWN_ERROR: "Something went wrong. Please try again.",
};

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function isApiErrorCode(code: string): code is ApiErrorCode {
  return code in fallbackMessages;
}

export function getApiErrorMessage(error: ApiError | null | undefined) {
  if (!error) {
    return fallbackMessages.UNKNOWN_ERROR;
  }

  if (error.message?.trim()) {
    return error.message;
  }

  return fallbackMessages[error.code] ?? fallbackMessages.UNKNOWN_ERROR;
}

export function createApiError(
  code: string | undefined,
  message: string | undefined,
  status?: number,
): ApiError {
  const safeCode = code && isApiErrorCode(code) ? code : "UNKNOWN_ERROR";

  return {
    code: safeCode,
    message: message?.trim() || fallbackMessages[safeCode],
    status,
  };
}
