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
