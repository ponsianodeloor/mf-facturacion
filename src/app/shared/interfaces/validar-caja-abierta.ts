export interface ValidarCajaAbierta {
  idNotaria: number;
  idCajero: number;
}

export interface ValidarCajaAbiertaResponse {
  message:            string;
  cajaAbierta:        CajaAbierta;
  tieneCajaAbierta:   boolean;
  totalValorApertura: string;
}

export interface CajaAbierta {
  id:              number;
  idCaja:          string;
  idCajero:        string;
  idNotaria:       string;
  fechaAbre:       string;
  fechaCierra:     null;
  estadoCaja:      string;
  saldoAbre:       string;
  saldoCierra:     null | string;
  saldoDiferencia: null | string;
  estado:          string;
}
