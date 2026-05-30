import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';

import { readApiError } from '../../core/api-error';
import { ResourceApiService } from '../../core/resource-api.service';
import { CrudFieldConfig, CrudResourceConfig, SelectOption } from './crud-registry';

type Row = Record<string, unknown>;

@Component({
  standalone: true,
  selector: 'app-entity-crud',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatToolbarModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>{{ config().title }}</mat-card-title>
        <mat-card-subtitle>CRUD vía API REST</mat-card-subtitle>
      </mat-card-header>

      <mat-card-content>
        <div class="toolbar">
          <button mat-flat-button color="primary" (click)="openCreate()" [disabled]="loading()">
            <mat-icon>add</mat-icon>
            Nuevo
          </button>
          <button mat-stroked-button (click)="reload()" [disabled]="loading()">
            <mat-icon>refresh</mat-icon>
            Actualizar
          </button>
        </div>

        @if (loading()) {
          <div class="center">
            <mat-spinner diameter="36" />
          </div>
        } @else if (error()) {
          <p class="error">{{ error() }}</p>
        } @else {
          <table mat-table [dataSource]="rows()" class="table">
            @for (col of config().columns; track col) {
              <ng-container [matColumnDef]="col">
                <th mat-header-cell *matHeaderCellDef>{{ col }}</th>
                <td mat-cell *matCellDef="let row">{{ formatCell(row[col]) }}</td>
              </ng-container>
            }

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Acciones</th>
              <td mat-cell *matCellDef="let row">
                <button mat-icon-button (click)="openEdit(row)" aria-label="Editar">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button color="warn" (click)="remove(row)" aria-label="Eliminar">
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns()"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns()"></tr>
          </table>

          @if (!rows().length) {
            <p class="empty">No hay registros.</p>
          }
        }
      </mat-card-content>
    </mat-card>

    @if (formOpen()) {
      <div class="dialog-backdrop" (click)="closeForm()"></div>
      <mat-card class="dialog">
        <mat-card-header>
          <mat-card-title>{{ editingId() ? 'Editar' : 'Crear' }} {{ config().title }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="save()" class="form">
            @for (field of config().fields; track field.key) {
              @if (field.type === 'select') {
                <mat-form-field appearance="outline">
                  <mat-label>{{ field.label }}</mat-label>
                  <mat-select [formControlName]="field.key">
                    @for (opt of selectOptions(field.key); track opt.value) {
                      <mat-option [value]="opt.value">{{ opt.label }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              } @else {
                <mat-form-field appearance="outline">
                  <mat-label>{{ field.label }}</mat-label>
                  <input
                    matInput
                    [type]="field.type === 'datetime-local' ? 'datetime-local' : field.type"
                    [formControlName]="field.key"
                  />
                </mat-form-field>
              }
            }

            <div class="form-actions">
              <button mat-button type="button" (click)="closeForm()">Cancelar</button>
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || saving()">
                Guardar
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: [
    `
      .toolbar {
        display: flex;
        gap: 10px;
        margin: 12px 0 16px;
      }

      .table {
        width: 100%;
      }

      .center {
        display: grid;
        place-items: center;
        padding: 24px;
      }

      .error {
        color: #b00020;
      }

      .empty {
        opacity: 0.7;
        margin-top: 8px;
      }

      .dialog-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.35);
        z-index: 1000;
      }

      .dialog {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 1001;
        width: min(480px, calc(100vw - 32px));
        max-height: 90dvh;
        overflow: auto;
      }

      .form {
        display: grid;
        gap: 8px;
        margin-top: 8px;
      }

      mat-form-field {
        width: 100%;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 8px;
      }
    `,
  ],
})
export class EntityCrudComponent implements OnInit {
  readonly config = input.required<CrudResourceConfig>();

  private readonly api = inject(ResourceApiService);
  private readonly snack = inject(MatSnackBar);

  readonly rows = signal<Row[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly formOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly options = signal<Record<string, SelectOption[]>>({});

  readonly displayedColumns = signal<string[]>([]);

  form = new FormGroup<Record<string, FormControl<string>>>({});

  ngOnInit() {
    const cfg = this.config();
    this.displayedColumns.set([...cfg.columns, 'actions']);
    this.buildForm(cfg.fields);
    this.reload();
  }

  reload() {
    const cfg = this.config();
    this.loading.set(true);
    this.error.set(null);
    this.api.list<Row>(cfg.resourcePath).subscribe({
      next: (data) => {
        this.rows.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(readApiError(err, 'No se pudo cargar la lista'));
        this.loading.set(false);
      },
    });
  }

  openCreate() {
    this.editingId.set(null);
    this.resetFormValues();
    void this.loadSelectOptions();
    this.formOpen.set(true);
  }

  openEdit(row: Row) {
    const cfg = this.config();
    const id = Number(row[cfg.idKey]);
    this.editingId.set(id);
    this.patchFormFromRow(row, cfg.fields);
    void this.loadSelectOptions();
    this.formOpen.set(true);
  }

  closeForm() {
    this.formOpen.set(false);
    this.editingId.set(null);
  }

  save() {
    if (this.form.invalid) return;

    const cfg = this.config();
    const body = this.formValueToPayload(cfg.fields);
    this.saving.set(true);

    const id = this.editingId();
    const req =
      id == null
        ? this.api.create(cfg.resourcePath, body)
        : this.api.update(cfg.resourcePath, id, body);

    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.snack.open('Guardado correctamente', 'Cerrar', { duration: 2500 });
        this.reload();
      },
      error: (err) => {
        this.saving.set(false);
        this.snack.open(readApiError(err), 'Cerrar', { duration: 4000 });
      },
    });
  }

  remove(row: Row) {
    const cfg = this.config();
    const id = Number(row[cfg.idKey]);
    if (!confirm(`¿Eliminar ${cfg.title.slice(0, -1)} #${id}?`)) return;

    this.api.remove(cfg.resourcePath, id).subscribe({
      next: () => {
        this.snack.open('Eliminado', 'Cerrar', { duration: 2500 });
        this.reload();
      },
      error: (err) => this.snack.open(readApiError(err), 'Cerrar', { duration: 4000 }),
    });
  }

  selectOptions(key: string): SelectOption[] {
    return this.options()[key] || [];
  }

  formatCell(value: unknown): string {
    if (value == null) return '—';
    if (typeof value === 'string' && value.includes('T')) {
      const d = new Date(value);
      if (!Number.isNaN(d.getTime())) return d.toLocaleString();
    }
    return String(value);
  }

  private buildForm(fields: CrudFieldConfig[]) {
    const controls: Record<string, FormControl<string>> = {};
    for (const f of fields) {
      const validators = f.required ? [Validators.required] : [];
      controls[f.key] = new FormControl('', { nonNullable: true, validators });
    }
    this.form = new FormGroup(controls);
  }

  private resetFormValues() {
    for (const key of Object.keys(this.form.controls)) {
      this.form.controls[key].setValue('');
    }
    this.form.markAsPristine();
  }

  private patchFormFromRow(row: Row, fields: CrudFieldConfig[]) {
    for (const f of fields) {
      const raw = row[f.key];
      if (raw == null) {
        this.form.controls[f.key].setValue('');
        continue;
      }
      if (f.type === 'datetime-local' && typeof raw === 'string') {
        this.form.controls[f.key].setValue(this.toDatetimeLocal(raw));
      } else {
        this.form.controls[f.key].setValue(String(raw));
      }
    }
  }

  private formValueToPayload(fields: CrudFieldConfig[]): Record<string, unknown> {
    const body: Record<string, unknown> = {};
    for (const f of fields) {
      const v = this.form.controls[f.key].value.trim();
      if (!v && !f.required) continue;

      if (f.type === 'number' || f.type === 'select') {
        body[f.key] = Number(v);
      } else if (f.type === 'datetime-local') {
        body[f.key] = new Date(v).toISOString();
      } else {
        body[f.key] = v;
      }
    }
    return body;
  }

  private async loadSelectOptions() {
    const map: Record<string, SelectOption[]> = {};
    for (const field of this.config().fields) {
      if (field.type === 'select' && field.selectOptions) {
        field.selectOptions().subscribe({
          next: (opts) => {
            map[field.key] = opts;
            this.options.set({ ...this.options(), ...map });
          },
          error: () => {
            map[field.key] = [];
            this.options.set({ ...this.options(), ...map });
          },
        });
      }
    }
  }

  private toDatetimeLocal(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}
