export type ApiError<TDetails extends Record<string, unknown> = Record<string, unknown>> = {
  error: string;
} & TDetails;

export type ApiSuccess<TPayload extends Record<string, unknown> = Record<string, unknown>> = {
  success: true;
} & TPayload;
