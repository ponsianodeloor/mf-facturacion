export interface AperturaCaja {
  message: string;
  data:    Data;
}

export interface Data {
  id:              number;
  idCaja:          number;
  idCajero:        number;
  idNotaria:       string;
  fechaAbre:       string;
  estadoCaja:      number;
  saldoAbre:       number;
  idPersonaCrea:   number;
  fechaCrea:       string;
  ipCrea:          string;
  equipoCrea:      string;
  estado:          string;
}
