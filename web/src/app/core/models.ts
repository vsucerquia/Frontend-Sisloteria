export type Jugador = {
  id_jugador: number;
  nombre: string;
  email: string;
  telefono?: string | null;
  fecha_registro: string;
};

export type Juego = {
  id_juego: number;
  nombre: string;
  tipo: string;
};

export type Sorteo = {
  id_sorteo: number;
  id_juego: number;
  fecha_sorteo: string;
  numero_ganador: string;
};

export type Boleto = {
  id_boleto: number;
  id_jugador: number;
  id_sorteo: number;
  numero_apostado: string;
  monto_apuesta: number;
  fecha_compra: string;
};

export type Premio = {
  id_premio: number;
  id_boleto: number;
  monto_premio: number;
  estado: string;
};

export type Pago = {
  id_pago: number;
  id_premio: number;
  metodo_pago: string;
  monto_pagado: number;
  fecha_pago: string;
};

export type TokenResponse = {
  access_token: string;
  token_type: string;
};

export type ApiErrorBody = {
  success?: boolean;
  error?: string;
};
