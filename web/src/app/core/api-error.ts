import { HttpErrorResponse } from '@angular/common/http';

import { ApiErrorBody } from './models';

export function readApiError(err: unknown, fallback = 'Error en la operación'): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error as ApiErrorBody | string | null;
    if (body && typeof body === 'object' && body.error) return body.error;
    if (typeof body === 'string' && body) return body;
    if (err.status === 401) return 'Sesión expirada o credenciales inválidas';
    if (err.status === 0) return 'No se pudo conectar con la API';
    return fallback;
  }
  return fallback;
}
