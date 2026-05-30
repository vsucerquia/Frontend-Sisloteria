import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { environment } from '../../environments/environment';

type ApiRootResponse = {
  message: string;
};

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  getRoot() {
    return this.http.get<ApiRootResponse>(`${environment.apiUrl}/`);
  }
}

