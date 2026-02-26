import { type ZodTypeAny } from "zod";

export async function parseRequestWithSchema<TSchema extends ZodTypeAny>(
  request: Request,
  schema: TSchema,
) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  return schema.safeParse(body);
}