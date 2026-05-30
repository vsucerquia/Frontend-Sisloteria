import { Observable, map } from 'rxjs';

import { ResourceApiService } from '../../core/resource-api.service';
import {
  Boleto,
  Juego,
  Jugador,
  Pago,
  Premio,
  Sorteo,
} from '../../core/models';

export type CrudFieldType = 'text' | 'email' | 'number' | 'datetime-local' | 'select';

export type SelectOption = { value: string | number; label: string };

export type CrudFieldConfig = {
  key: string;
  label: string;
  type: CrudFieldType;
  required?: boolean;
  selectOptions?: () => Observable<SelectOption[]>;
};

export type CrudResourceConfig = {
  title: string;
  resourcePath: string;
  idKey: string;
  columns: string[];
  fields: CrudFieldConfig[];
};

export type CrudResourceKey =
  | 'jugadores'
  | 'juegos'
  | 'sorteos'
  | 'boletos'
  | 'premios'
  | 'pagos';

export function buildCrudRegistry(api: ResourceApiService): Record<CrudResourceKey, CrudResourceConfig> {
  const jugadorOptions = () =>
    api.list<Jugador>('jugadores').pipe(
      map((rows) => rows.map((j) => ({ value: j.id_jugador, label: `${j.id_jugador} — ${j.nombre}` }))),
    );

  const juegoOptions = () =>
    api.list<Juego>('juegos').pipe(
      map((rows) => rows.map((j) => ({ value: j.id_juego, label: `${j.id_juego} — ${j.nombre}` }))),
    );

  const sorteoOptions = () =>
    api.list<Sorteo>('sorteos').pipe(
      map((rows) =>
        rows.map((s) => ({
          value: s.id_sorteo,
          label: `#${s.id_sorteo} — juego ${s.id_juego} (${s.numero_ganador})`,
        })),
      ),
    );

  const boletoOptions = () =>
    api.list<Boleto>('boletos').pipe(
      map((rows) =>
        rows.map((b) => ({
          value: b.id_boleto,
          label: `#${b.id_boleto} — ${b.numero_apostado}`,
        })),
      ),
    );

  const premioOptions = () =>
    api.list<Premio>('premios').pipe(
      map((rows) =>
        rows.map((p) => ({
          value: p.id_premio,
          label: `#${p.id_premio} — $${p.monto_premio} (${p.estado})`,
        })),
      ),
    );

  return {
    jugadores: {
      title: 'Jugadores',
      resourcePath: 'jugadores',
      idKey: 'id_jugador',
      columns: ['id_jugador', 'nombre', 'email', 'telefono', 'fecha_registro'],
      fields: [
        { key: 'nombre', label: 'Nombre', type: 'text', required: true },
        { key: 'email', label: 'Email', type: 'email', required: true },
        { key: 'telefono', label: 'Teléfono', type: 'text' },
      ],
    },
    juegos: {
      title: 'Juegos',
      resourcePath: 'juegos',
      idKey: 'id_juego',
      columns: ['id_juego', 'nombre', 'tipo'],
      fields: [
        { key: 'nombre', label: 'Nombre', type: 'text', required: true },
        { key: 'tipo', label: 'Tipo', type: 'text', required: true },
      ],
    },
    sorteos: {
      title: 'Sorteos',
      resourcePath: 'sorteos',
      idKey: 'id_sorteo',
      columns: ['id_sorteo', 'id_juego', 'fecha_sorteo', 'numero_ganador'],
      fields: [
        { key: 'id_juego', label: 'Juego', type: 'select', required: true, selectOptions: juegoOptions },
        { key: 'fecha_sorteo', label: 'Fecha del sorteo', type: 'datetime-local', required: true },
        { key: 'numero_ganador', label: 'Número ganador', type: 'text', required: true },
      ],
    },
    boletos: {
      title: 'Boletos',
      resourcePath: 'boletos',
      idKey: 'id_boleto',
      columns: ['id_boleto', 'id_jugador', 'id_sorteo', 'numero_apostado', 'monto_apuesta', 'fecha_compra'],
      fields: [
        { key: 'id_jugador', label: 'Jugador', type: 'select', required: true, selectOptions: jugadorOptions },
        { key: 'id_sorteo', label: 'Sorteo', type: 'select', required: true, selectOptions: sorteoOptions },
        { key: 'numero_apostado', label: 'Número apostado', type: 'text', required: true },
        { key: 'monto_apuesta', label: 'Monto apuesta', type: 'number', required: true },
      ],
    },
    premios: {
      title: 'Premios',
      resourcePath: 'premios',
      idKey: 'id_premio',
      columns: ['id_premio', 'id_boleto', 'monto_premio', 'estado'],
      fields: [
        { key: 'id_boleto', label: 'Boleto', type: 'select', required: true, selectOptions: boletoOptions },
        { key: 'monto_premio', label: 'Monto premio', type: 'number', required: true },
        { key: 'estado', label: 'Estado', type: 'text', required: true },
      ],
    },
    pagos: {
      title: 'Pagos',
      resourcePath: 'pagos',
      idKey: 'id_pago',
      columns: ['id_pago', 'id_premio', 'metodo_pago', 'monto_pagado', 'fecha_pago'],
      fields: [
        { key: 'id_premio', label: 'Premio', type: 'select', required: true, selectOptions: premioOptions },
        { key: 'metodo_pago', label: 'Método de pago', type: 'text', required: true },
        { key: 'monto_pagado', label: 'Monto pagado', type: 'number', required: true },
      ],
    },
  };
}
