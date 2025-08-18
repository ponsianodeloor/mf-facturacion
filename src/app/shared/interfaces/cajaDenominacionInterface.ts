export interface DenominacionItem {
  idCaja: number;
  idCajero: string;
  idResponsableOperacion: string;
  idOperacion: number;
  estadoOperacion: number;
  tipoOperacion: number;
  tipoDinero: number;
  denominacion: number;
  cantidad: number;
  total: number;
  estado: string;
  idPersonaCrea: number;
  //ipCrea: string;
  //equipoCrea: string;
}

export interface DenominacionPayload {
  todoONada: boolean;
  items: DenominacionItem[];
}
