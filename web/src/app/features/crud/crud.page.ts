import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ResourceApiService } from '../../core/resource-api.service';
import { EntityCrudComponent } from './entity-crud.component';
import { CrudResourceKey, buildCrudRegistry } from './crud-registry';

@Component({
  standalone: true,
  selector: 'app-crud-page',
  imports: [EntityCrudComponent],
  template: `@if (config) {
    <app-entity-crud [config]="config" />
  } @else {
    <p>Recurso no configurado.</p>
  }`,
})
export class CrudPage {
  private readonly route = inject(ActivatedRoute);
  private readonly registry = buildCrudRegistry(inject(ResourceApiService));

  readonly config = this.resolveConfig();

  private resolveConfig() {
    const key = this.route.snapshot.data['resource'] as CrudResourceKey | undefined;
    if (!key) return undefined;
    return this.registry[key];
  }
}
