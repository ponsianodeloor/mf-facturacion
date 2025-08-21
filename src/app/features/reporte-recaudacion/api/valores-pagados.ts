export interface ValoresPagadosResponse {
    id: number;
    idSolicitudActos: string;
    idCatalagoMedioPago: string;
    valorPagado: string;
    fechaPago: string;
    observacionPago: string;
    estado: string;
    fechaCrea: string;
    fechaModifica: string;
    idPersonaCrea: string;
    idPersonaModifica: string;
    ipCrea: string;
    equipoCrea: string;
    ipModifica: string;
    equipoModifica: string;
    motivoModifica: string;
    idArchivoFlujoAgenda: string;
    tipoTransaccion: string;
    idCatalogoBanco: number;
    refTransferencia: string;
    idCaja: number;
    idOperacion: number;
}

export interface CajaNotariaDataResponse {
    id: number;
    idCaja: number;
    idNotaria: number;
    estadoCaja: number;
    estado: string;
    fechaCrea: string;
    fechaModifica: string;
    idPersonaCrea: number;
    idPersonaModifica: string;
    ipCrea: string;
    equipoCrea: string;
    ipModifica: string;
    equipoModifica: string;
    motivoModifica: string;
}

export interface CajaNotariaResponse {
    total: number;
    page: number;
    pageSize: number;
    data: CajaNotariaDataResponse[];
}

export interface ValoresPagadosFiltroFechaCaja {
    id: number;
    idSolicitudActos: string;
    idCatalagoMedioPago: string;
    medioPago_descripcion: string;
    valorPagado: string;
    fechaPago: string;
    observacionPago: string;
    estado: string;
    idArchivoFlujoAgenda: number;
    uuidArchivo: string;
    tipoArchivo: string;
    tipoTransaccion: string;
    idCatalogoBanco: number;
    banco_descripcion: string;
    referencia: string;
    idCaja: string;
    idOperacion: string;
}

export interface CajaNotariaAllResponse {
    id: number;
    nombre: string;
    idNotaria: string;
    observacion: string;
    estado: string;
}