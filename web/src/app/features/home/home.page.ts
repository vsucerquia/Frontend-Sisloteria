import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';

import { MatCardModule } from '@angular/material/card';

import { ApiService } from '../../core/api.service';

@Component({
  standalone: true,
  selector: 'app-home-page',
  imports: [CommonModule, MatCardModule],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>Conexión con backend</mat-card-title>
        <mat-card-subtitle>{{ status() }}</mat-card-subtitle>
      </mat-card-header>

      <mat-card-content style="padding-top: 8px;">
        @if (status() === 'loading') {
          <div>Consultando API...</div>
        } @else if (status() === 'ok') {
          <div><strong>OK</strong> — {{ message() }}</div>
        } @else {
          <div><strong>Error</strong> — {{ message() }}</div>
        }
      </mat-card-content>
    </mat-card>
  `,
})
export class HomePage {
  readonly status = signal<'loading' | 'ok' | 'error'>('loading');
  readonly message = signal<string>('');

  constructor(private readonly api: ApiService) {
    this.api.getRoot().subscribe({
      next: (r) => {
        this.status.set('ok');
        this.message.set(r.message);
      },
      error: () => {
        this.status.set('error');
        this.message.set('No se pudo conectar al backend.');
      },
    });
  }
}

