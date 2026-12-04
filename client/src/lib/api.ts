import { VisitRequestCreated, type VisitRequestInput } from '@gereh/shared';

/** The only place the site calls /api. Every answer is checked against its shared schema. */

/** Thrown when a call fails: no answer, an error status, or an answer of the wrong shape. */
export class ApiCallError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'ApiCallError';
  }
}

async function post<T>(path: string, body: unknown, schema: { parse: (data: unknown) => T }) {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (error) {
    throw new ApiCallError(`POST ${path}: no answer`, { cause: error });
  }
  if (!res.ok) throw new ApiCallError(`POST ${path}: status ${res.status}`);
  try {
    return schema.parse(await res.json());
  } catch (error) {
    throw new ApiCallError(`POST ${path}: unexpected answer`, { cause: error });
  }
}

/** Saves a visit request and returns its id. */
export function sendVisitRequest(request: VisitRequestInput): Promise<VisitRequestCreated> {
  return post('/visit-requests', request, VisitRequestCreated);
}
