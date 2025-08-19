export interface PagoSolicitudActaRequest {
  id: number;
  estadoCobrado: number;
  idCaja: number;
  idOperacion: number;
  pagos: DetalleValoresPagados[];
}


export interface DetalleValoresPagados {
  valorPagado: number;
  idCatalogoMedioPago: number;
  idCatalogoBanco: number;
  refTransferencia: string;
}

export interface SolicitudActoDetalle{
  id: number;
  idSolicitudActos: number;
  idActoNotarial: number;
  nombreActoNotarial: string;
  cantidad: number;
  estado: string;
  fechaCrea: Date;
  valorUnitario: number;
  iva: number;
  subtotalSinIva: number;
  total: number;
}

export interface Iva {
  valor: number;
}


