/**
 * Shared error codes for consistent API responses, client handling, and logging.
 *
 * Codes are stable string identifiers; HTTP status mapping lives in the API layer.
 */

export const ErrorCodes = {
  // Authentication & authorization
  AUTH_INVALID_CREDENTIALS: "AUTH_INVALID_CREDENTIALS",
  AUTH_TOKEN_EXPIRED: "AUTH_TOKEN_EXPIRED",
  AUTH_TOKEN_INVALID: "AUTH_TOKEN_INVALID",
  AUTH_SESSION_REVOKED: "AUTH_SESSION_REVOKED",
  AUTH_MFA_REQUIRED: "AUTH_MFA_REQUIRED",
  AUTH_FORBIDDEN: "AUTH_FORBIDDEN",
  AUTH_INSUFFICIENT_PERMISSIONS: "AUTH_INSUFFICIENT_PERMISSIONS",
  AUTH_ORG_ACCESS_DENIED: "AUTH_ORG_ACCESS_DENIED",

  // Validation
  VALIDATION_FAILED: "VALIDATION_FAILED",
  VALIDATION_INVALID_INPUT: "VALIDATION_INVALID_INPUT",
  VALIDATION_MISSING_FIELD: "VALIDATION_MISSING_FIELD",
  VALIDATION_INVALID_FORMAT: "VALIDATION_INVALID_FORMAT",

  // Resources
  RESOURCE_NOT_FOUND: "RESOURCE_NOT_FOUND",
  RESOURCE_ALREADY_EXISTS: "RESOURCE_ALREADY_EXISTS",
  RESOURCE_CONFLICT: "RESOURCE_CONFLICT",
  RESOURCE_GONE: "RESOURCE_GONE",
  RESOURCE_LOCKED: "RESOURCE_LOCKED",

  // Multi-tenancy
  TENANT_NOT_FOUND: "TENANT_NOT_FOUND",
  TENANT_SUSPENDED: "TENANT_SUSPENDED",
  TENANT_QUOTA_EXCEEDED: "TENANT_QUOTA_EXCEEDED",
  TENANT_FEATURE_DISABLED: "TENANT_FEATURE_DISABLED",

  // CRM
  CRM_CUSTOMER_NOT_FOUND: "CRM_CUSTOMER_NOT_FOUND",
  CRM_DEAL_INVALID_STAGE: "CRM_DEAL_INVALID_STAGE",
  CRM_PIPELINE_NOT_FOUND: "CRM_PIPELINE_NOT_FOUND",
  CRM_LEAD_ALREADY_CONVERTED: "CRM_LEAD_ALREADY_CONVERTED",

  // HRM
  HRM_EMPLOYEE_NOT_FOUND: "HRM_EMPLOYEE_NOT_FOUND",
  HRM_LEAVE_INSUFFICIENT_BALANCE: "HRM_LEAVE_INSUFFICIENT_BALANCE",
  HRM_LEAVE_OVERLAP: "HRM_LEAVE_OVERLAP",
  HRM_REVIEW_NOT_EDITABLE: "HRM_REVIEW_NOT_EDITABLE",

  // Projects
  PROJECTS_NOT_FOUND: "PROJECTS_NOT_FOUND",
  PROJECTS_TASK_INVALID_STATE: "PROJECTS_TASK_INVALID_STATE",
  PROJECTS_WIP_LIMIT_EXCEEDED: "PROJECTS_WIP_LIMIT_EXCEEDED",

  // LMS / Education
  LMS_COURSE_NOT_FOUND: "LMS_COURSE_NOT_FOUND",
  LMS_ENROLLMENT_CLOSED: "LMS_ENROLLMENT_CLOSED",
  LMS_ASSIGNMENT_PAST_DUE: "LMS_ASSIGNMENT_PAST_DUE",
  LMS_EXAM_MAX_ATTEMPTS: "LMS_EXAM_MAX_ATTEMPTS",

  // Billing
  BILLING_PLAN_NOT_FOUND: "BILLING_PLAN_NOT_FOUND",
  BILLING_SUBSCRIPTION_INACTIVE: "BILLING_SUBSCRIPTION_INACTIVE",
  BILLING_INVOICE_NOT_PAYABLE: "BILLING_INVOICE_NOT_PAYABLE",
  BILLING_PAYMENT_FAILED: "BILLING_PAYMENT_FAILED",
  BILLING_SEAT_LIMIT_EXCEEDED: "BILLING_SEAT_LIMIT_EXCEEDED",

  // AI
  AI_SERVICE_UNAVAILABLE: "AI_SERVICE_UNAVAILABLE",
  AI_RATE_LIMITED: "AI_RATE_LIMITED",
  AI_CONTEXT_TOO_LARGE: "AI_CONTEXT_TOO_LARGE",
  AI_DOCUMENT_PROCESSING_FAILED: "AI_DOCUMENT_PROCESSING_FAILED",
  AI_MODEL_NOT_CONFIGURED: "AI_MODEL_NOT_CONFIGURED",

  // Integrations
  WEBHOOK_DELIVERY_FAILED: "WEBHOOK_DELIVERY_FAILED",
  WEBHOOK_INVALID_SIGNATURE: "WEBHOOK_INVALID_SIGNATURE",
  API_KEY_REVOKED: "API_KEY_REVOKED",
  API_KEY_EXPIRED: "API_KEY_EXPIRED",

  // Rate limiting & infrastructure
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  DATABASE_ERROR: "DATABASE_ERROR",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

/** Human-readable default messages keyed by error code. */
export const ErrorMessages: Record<ErrorCode, string> = {
  AUTH_INVALID_CREDENTIALS: "Invalid email or password.",
  AUTH_TOKEN_EXPIRED: "Your session has expired. Please sign in again.",
  AUTH_TOKEN_INVALID: "Invalid authentication token.",
  AUTH_SESSION_REVOKED: "Your session was revoked.",
  AUTH_MFA_REQUIRED: "Multi-factor authentication is required.",
  AUTH_FORBIDDEN: "You do not have access to this resource.",
  AUTH_INSUFFICIENT_PERMISSIONS: "Insufficient permissions for this action.",
  AUTH_ORG_ACCESS_DENIED: "You do not belong to this organization.",

  VALIDATION_FAILED: "One or more fields failed validation.",
  VALIDATION_INVALID_INPUT: "The request body is invalid.",
  VALIDATION_MISSING_FIELD: "A required field is missing.",
  VALIDATION_INVALID_FORMAT: "A field has an invalid format.",

  RESOURCE_NOT_FOUND: "The requested resource was not found.",
  RESOURCE_ALREADY_EXISTS: "A resource with these attributes already exists.",
  RESOURCE_CONFLICT: "The request conflicts with the current state.",
  RESOURCE_GONE: "The resource is no longer available.",
  RESOURCE_LOCKED: "The resource is locked and cannot be modified.",

  TENANT_NOT_FOUND: "Organization not found.",
  TENANT_SUSPENDED: "This organization account is suspended.",
  TENANT_QUOTA_EXCEEDED: "Organization quota exceeded.",
  TENANT_FEATURE_DISABLED: "This feature is not enabled for your plan.",

  CRM_CUSTOMER_NOT_FOUND: "Customer not found.",
  CRM_DEAL_INVALID_STAGE: "Deal cannot move to the requested pipeline stage.",
  CRM_PIPELINE_NOT_FOUND: "Sales pipeline not found.",
  CRM_LEAD_ALREADY_CONVERTED: "Lead has already been converted.",

  HRM_EMPLOYEE_NOT_FOUND: "Employee record not found.",
  HRM_LEAVE_INSUFFICIENT_BALANCE: "Insufficient leave balance.",
  HRM_LEAVE_OVERLAP: "Leave dates overlap with an existing request.",
  HRM_REVIEW_NOT_EDITABLE: "Performance review cannot be edited in its current state.",

  PROJECTS_NOT_FOUND: "Project not found.",
  PROJECTS_TASK_INVALID_STATE: "Task cannot transition to the requested status.",
  PROJECTS_WIP_LIMIT_EXCEEDED: "Column WIP limit exceeded.",

  LMS_COURSE_NOT_FOUND: "Course not found.",
  LMS_ENROLLMENT_CLOSED: "Enrollment is closed for this course.",
  LMS_ASSIGNMENT_PAST_DUE: "Assignment submission deadline has passed.",
  LMS_EXAM_MAX_ATTEMPTS: "Maximum exam attempts reached.",

  BILLING_PLAN_NOT_FOUND: "Billing plan not found.",
  BILLING_SUBSCRIPTION_INACTIVE: "Subscription is not active.",
  BILLING_INVOICE_NOT_PAYABLE: "Invoice cannot be paid in its current state.",
  BILLING_PAYMENT_FAILED: "Payment processing failed.",
  BILLING_SEAT_LIMIT_EXCEEDED: "Seat limit exceeded for current plan.",

  AI_SERVICE_UNAVAILABLE: "AI service is temporarily unavailable.",
  AI_RATE_LIMITED: "AI request rate limit exceeded.",
  AI_CONTEXT_TOO_LARGE: "Conversation context exceeds the allowed size.",
  AI_DOCUMENT_PROCESSING_FAILED: "Document ingestion failed.",
  AI_MODEL_NOT_CONFIGURED: "No AI model is configured for this environment.",

  WEBHOOK_DELIVERY_FAILED: "Webhook delivery failed.",
  WEBHOOK_INVALID_SIGNATURE: "Webhook signature verification failed.",
  API_KEY_REVOKED: "API key has been revoked.",
  API_KEY_EXPIRED: "API key has expired.",

  RATE_LIMIT_EXCEEDED: "Too many requests. Please try again later.",
  SERVICE_UNAVAILABLE: "Service temporarily unavailable.",
  DATABASE_ERROR: "A database error occurred.",
  INTERNAL_ERROR: "An unexpected error occurred.",
};

/** Suggested HTTP status codes for each error category. */
export const ErrorHttpStatus: Partial<Record<ErrorCode, number>> = {
  AUTH_INVALID_CREDENTIALS: 401,
  AUTH_TOKEN_EXPIRED: 401,
  AUTH_TOKEN_INVALID: 401,
  AUTH_SESSION_REVOKED: 401,
  AUTH_MFA_REQUIRED: 401,
  AUTH_FORBIDDEN: 403,
  AUTH_INSUFFICIENT_PERMISSIONS: 403,
  AUTH_ORG_ACCESS_DENIED: 403,

  VALIDATION_FAILED: 400,
  VALIDATION_INVALID_INPUT: 400,
  VALIDATION_MISSING_FIELD: 400,
  VALIDATION_INVALID_FORMAT: 400,

  RESOURCE_NOT_FOUND: 404,
  RESOURCE_GONE: 410,
  RESOURCE_CONFLICT: 409,
  RESOURCE_ALREADY_EXISTS: 409,
  RESOURCE_LOCKED: 423,

  TENANT_NOT_FOUND: 404,
  TENANT_SUSPENDED: 403,
  TENANT_QUOTA_EXCEEDED: 402,
  TENANT_FEATURE_DISABLED: 403,

  RATE_LIMIT_EXCEEDED: 429,
  AI_RATE_LIMITED: 429,
  SERVICE_UNAVAILABLE: 503,
  AI_SERVICE_UNAVAILABLE: 503,
  DATABASE_ERROR: 500,
  INTERNAL_ERROR: 500,
};

export interface AppErrorShape {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
  requestId?: string;
}

export function createAppError(
  code: ErrorCode,
  overrides?: Partial<Pick<AppErrorShape, "message" | "details" | "requestId">>,
): AppErrorShape {
  return {
    code,
    message: overrides?.message ?? ErrorMessages[code],
    ...(overrides?.details ? { details: overrides.details } : {}),
    ...(overrides?.requestId ? { requestId: overrides.requestId } : {}),
  };
}

export function isErrorCode(value: string): value is ErrorCode {
  return Object.values(ErrorCodes).includes(value as ErrorCode);
}

export function httpStatusForError(code: ErrorCode, fallback = 500): number {
  return ErrorHttpStatus[code] ?? fallback;
}
