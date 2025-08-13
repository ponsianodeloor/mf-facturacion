export interface PagoSolicitudActaInterface {
  idSolicitud: number;
  estadoCobrado: number;
  Detalle: DetalleValoresPagados[];
}


export interface DetalleValoresPagados {
  valorPago: number;
  idCatalogoMedioPago: number;
  idCatalogoBanco: number;
  refTransferencia: string;
  tipoTransferencia: number; // que son
  idArchivoflujoAgenda: number; // que son
}




//el campo fechaPago se debe de guardar la fecha por default
