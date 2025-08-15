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


export interface VsReporteAgendamientoRecaudacion {
  rowId: number;
  id: number;
  idNotaria: number;
  pkUbiNotaria: number;
  nombreNotaria: string;
  idActoNotarial: number;
  nombreActo: string;
  idCatalogoTipoAgenda: number;
  descripcionCatalogoTipoAgenda: string;
  idFuncionario: number;
  identificacion: string;
  apellidosNombres: string;
  fechaInicial: string; // o Date si se parsea
  fechaFinal: string;   // o Date si se parsea
  valorEstado: number;
  descripcionValorEstado: string;
  observacionEstado: string;
  provincia: string;
  canton: string;
  observacionesCliente: string;
  observacionesNotaria: string;
  matrizArchivoCargado: string;
  extractoArchivoCargado: string;
  razonArchivoCargado: string;
  idCatalogoEstadoAgenda: number;
  fechaCrea: string; // o Date
  escritura: string;
  idEscritura: number;
  idSolicitudActosPadre: number;
  numeroJuegosSolicitados: number;
  idTipoActoNotarial: number;
  estadoCobrado: number;
  descripcionCatalogoEstadoCobrado: string;
  fechaEmision: string; // o Date
  numeroFacturaCompleto: string;
  idPersona: number;
  personaFacturadora: string;
  valorUnitario: number;
  iva: number;
  subtotal: number;
  total: number;
}
