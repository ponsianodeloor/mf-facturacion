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
    idValoresPagados: number;
    idSolicitudActos: number;
    idCatalagoMedioPago: number;
    valorPagado: number;
    fechaPago: string;
    observacionPago: string;
    estado: string;
    idArchivoFlujoAgenda: number;
    tipoTransaccion: number;
    idCatalogoBanco: number;
    referencia: string;
    idCajaAperturaCierre: number;
    idCaja: number;
    nombre: string;
    idCajero: number;
}

export interface CajaNotariaAllResponse {
    id: number;
    nombre: string;
    idNotaria: string;
    observacion: string;
    estado: string;
}

export interface MedioPagosAallResponse {
    id: number;
    nemonico: string;
    nombre: string;
    orden: number;
    descripcion: string;
}