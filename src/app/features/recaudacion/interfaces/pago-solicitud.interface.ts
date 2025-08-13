export interface PagoSolicitudInterface {
  idSolicitud: number;
  Detalle: DetallePagoSolicitudInterface[];
}


export interface DetallePagoSolicitudInterface {
  valorPago: number;
  idCatalogoMedioPago: number;
  idCatalogoBanco: number;
  refTransferencia: string;
  tipoTransferencia: number;
}




//el campo fechaPago se debe de guardar la fecha por default
