import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ResourceApiService {
  private readonly http = inject(HttpClient);

  list<T>(resourcePath: string) {
    return this.http.get<T[]>(`${environment.apiUrl}/${resourcePath}/`);
  }

  create<T>(resourcePath: string, body: Record<string, unknown>) {
    return this.http.post<T>(`${environment.apiUrl}/${resourcePath}/`, body);
  }

  update<T>(resourcePath: string, id: number, body: Record<string, unknown>) {
    return this.http.put<T>(`${environment.apiUrl}/${resourcePath}/${id}`, body);
  }

  remove(resourcePath: string, id: number) {
    return this.http.delete(`${environment.apiUrl}/${resourcePath}/${id}`);
  }
}
