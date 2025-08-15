export interface ReporteAgendamiento {
  id: number;
  idNotaria: number;
  nombreNotaria: string;
  idActoNotarial: number;
  nombreActo: string;
  identificacion: string;
  apellidosNombres: string;
  fechaEmision: string;
  numeroFacturaCompleto: string;
  valorUnitario: number;
  iva: number;
  subtotal: number;
  total: number;
  estadoCobrado?: number;
  descripcionCatalogoEstadoCobrado?: string;
  personaFacturadora:string;
}
