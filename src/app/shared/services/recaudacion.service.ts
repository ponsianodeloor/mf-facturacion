import { Injectable } from '@angular/core';
import { environment } from "../../../environments/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { DenominacionPayload } from '../../shared/interfaces/cajaDenominacionInterface';
import { CajaAperturaCierre } from '../../shared/interfaces/cajaAperturaCierre';
import { Iva, PagoSolicitudActaRequest, SolicitudActoDetalle } from '../interfaces/pago-solicitud.interface';
import { ValoresPagadosResponse } from '../../features/reporte-recaudacion/api/valores-pagados'
import { TableSearchPaginated } from '../../shared/components/tabla-search/table'
@Injectable({
  providedIn: 'root'
})
export class RecaudacionService {

  private apitelematico = environment.API_TELEMATICO;
  private apiPesnot = environment.API_PESNOT;
  private msgestionnotariasservivce = environment.MS_GESTION_NOTARIAS_SERVIVCE;
  private msParametrosSistemaPesnot = environment.MS_PARAMETROS_SISTEMA_PESNOT;
  private msValores = environment.MS_PESNOT_VALORES_PAGADOS;
  private endpointreporteagendamiento = environment.ENDPOINT_REPORTE_AGENDAMIENTO;

  private apiUrl = environment.API;
  private apiDashboard = environment.API_DASHBOARD;
  private msCajaDenominacion = environment.MS_DENOMINACION;
  private msAperturaCierre = environment.MS_APERTURACIERRA;
  private msActualizarEstadoCaja = environment.MS_ACTUALIZARESTADOCAJA;
  private msSolicitudActoDetalle = environment.MS_SOLICITUD_ACTO_DETALLE;
  private msGestionSolicitudActo = environment.MS_GESTION_NOTARIAS_SOLICITUD_ACTOS;
  private msGestionNotariasServiceReporteAgendamientoRecaudacion = environment.MS_GESTION_NOTARIAS_SERVICE_REPORTE_AGENDAMIENTO_RECAUDACION;
  private msPesnotActoService = environment.MS_PESNOT_ACTO_SERVICE;

  private endpointGetIva = environment.ENDPOINT_GET_IVA;
  private endpointGetSolicitudActoDetalle = environment.ENDPOINT_GET_SOLICITUD_ACTO_DETALLE;
  private endpointPostSolicitudActoEstado = environment.ENDPOINT_POST_SOLICITUD_ACTO_ESTADO;
  private endpointPostSaveSolicitudActoRecaudacion = environment.ENDPOINT_POST_SAVE_SOLICITUD_ACTO_RECAUDACION;
  private endpointGetReporteAgendamientoById = environment.ENDPOINT_GET_REPORTE_AGENDAMIENTO_BY_ID;
  private endpoint_get_valores_pagados_all = environment.ENDPOINT_GET_VALORES_PAGADOS_ALL;
  private endpoint_get_valores_pagados_filtros = environment.ENDPOINT_GET_VALORES_PAGADOS_FILTROS
  private endpointPostPesnotActoGeneratePdf = environment.ENDPOINT_POST_PESNOT_ACTO_GENERATE_PDF;

  private apiTeleCaja = environment.API_TELEMATICO + environment.MS_GESTION_NOTARIAS_SERVIVCE + environment.EP_CAJA_NOTARIA_TELE
  private apiTeleCajaAperturaCierra = environment.API_TELEMATICO + environment.MS_GESTION_NOTARIAS_SERVIVCE + environment.EP_CAJA_APERTURA_CIERRA

  constructor(private http: HttpClient) { }


  obtenerReporteAgendamiento(
    idNotaria: number,
    page: number,
    size: number,
    sortBy: string,
    sortDirection: string,
    estadoCobrado?: string,
    fechaEmision?: Date,
    identificacion?: string,
  ): Observable<any> {
    let params = new HttpParams()
      .set('idNotaria', idNotaria.toString())
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);

    if (estadoCobrado) {
      params = params.set('estadoCobrado', estadoCobrado);
    }
    if (fechaEmision) {
      params = params.set('fechaEmision', fechaEmision.toISOString().split('T')[0]);
    }
    if (identificacion) {
      params = params.set('identificacion', identificacion);
    }

    const url = `${this.apitelematico}${this.msgestionnotariasservivce}${this.endpointreporteagendamiento}`;
    return this.http.get(url, { params });
  }

  getCajas(): Observable<any> {
    return this.http.get(`${this.apiDashboard}${this.msActualizarEstadoCaja}`);
  }


  getCajasParametros(idNotaria: number, estadosCaja: number, idPersona: string): Observable<any> {
    const url = `${this.apiDashboard}${this.msActualizarEstadoCaja}?where[idNotaria]=${idNotaria}&where[estadoCaja]=${estadosCaja}&where[idPersonaCrea]=${idPersona}`;
    return this.http.get(url);
  }

  getCajaEstado(estadosCaja: number, idCaja: number): Observable<any> {
    const url = `${this.apiDashboard}${this.msAperturaCierre}?where[estadoCaja]=${estadosCaja}&where[idCaja]=${idCaja}`;
    return this.http.get(url);
  }

  getCajaIdcaja(idCaja: number): Observable<any> {

    const url = `${this.apiDashboard}${this.msActualizarEstadoCaja}?where[idCaja]=${idCaja}`;
    return this.http.get(url);
  }

  getCajasApertura(idNotaria: number, estadosCaja: number, idPersona: string): Observable<any> {
    const url = `${this.apiDashboard}${this.msAperturaCierre}?where[idNotaria]=${idNotaria}&where[estadoCaja]=${estadosCaja}&where[idPersonaCrea]=${idPersona}`;
    return this.http.get(url);
  }

  updateAperturaCierreEstadoCaja(id: number, idCaja: number, estadoCaja: number): Observable<any> {
    const url = `${this.apiDashboard}${this.msAperturaCierre}/${id}`;
    const body = {
      idCaja: idCaja,
      estadoCaja: estadoCaja
    };

    return this.http.put(url, body);
  }

  getOperacionId(idCaja: number, idOperacion: number, estadoCaja: number): Observable<any> {
    const url = `${this.apiDashboard}${this.msAperturaCierre}?where[idCaja]=${idCaja}&where[id]=${idOperacion}&where[estadoCaja]=${estadoCaja}`;
    return this.http.get(url);
  }

  // recaudacion.service.ts
  getCajasAperturaDetalle(
    idNotaria: number,
    estadoCaja: number,
    idPersona: string,
    idCaja: number
  ) {
    const url = `${this.apiDashboard}${this.msAperturaCierre}` +
      `?where[idNotaria]=${idNotaria}` +
      `&where[estadoCaja]=${estadoCaja}` +
      `&where[idPersonaCrea]=${idPersona}` +
      `&where[idCaja]=${idCaja}`;
    return this.http.get(url);
  }

  getCajasIdNotaria(idNotaria: number): Observable<any> {
    const params = new HttpParams()
      .set('idNotaria', idNotaria.toString());

    return this.http.get(`${this.apiDashboard}${this.msActualizarEstadoCaja}`, { params });
  }

  getSumaValoresPagados(idCaja: number, idOperacion: number): Observable<any> {
    return this.http.get(`${this.apitelematico}${this.msValores}/suma-by-operacion/${idOperacion}/caja/${idCaja}`
    );
  }

  getDetalleValoresPagados(idOperacion: number, idCaja: number): Observable<any> {
    const params = new HttpParams()
    //.set('idNotaria', idNotaria.toString());

    return this.http.get(`${this.apiDashboard}${this.msActualizarEstadoCaja}`, { params });
  }

  putDenominacion(payload: DenominacionPayload): Observable<any> {
    return this.http.post(`${this.apiDashboard}${this.msCajaDenominacion}`, payload);
  }

  postCajaAperturaCierre(payload: CajaAperturaCierre): Observable<any> {
    return this.http.post(`${this.apiDashboard}${this.msAperturaCierre}`, payload);
  }

  getActualizarEstadoCaja(idcaja: number, idEstado: string): Observable<any> {
    return this.http.put(
      `${this.apiDashboard}${this.msActualizarEstadoCaja}/${idcaja}`,
      { estadoCaja: idEstado }
    );
  }
  getIvaRate(): Observable<Iva> {
    return this.http.get<Iva>(
      `${this.apitelematico}${this.msParametrosSistemaPesnot}${this.endpointGetIva}`
    );
  }

  getSolicitudActoDetalle(idSolicitudActos: number, page: number, size: number, sortBy: string, sortDirection: string,): Observable<SolicitudActoDetalle[]> {

    let params = new HttpParams()
      .set('idSolicitudActos', idSolicitudActos.toString())
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);

    const url = `${this.apitelematico}${this.msSolicitudActoDetalle}${this.endpointGetSolicitudActoDetalle}`;

    return this.http.get<SolicitudActoDetalle[]>(url, { params });
  }

  postUpdateSolicitudActaEstadoCobrado(idSolicitudActos: number, estadoCobrado: number): Observable<any> {
    const url = `${this.apitelematico}${this.msGestionSolicitudActo}${this.endpointPostSolicitudActoEstado}/${idSolicitudActos}/estado-cobrado/${estadoCobrado}`;
    return this.http.post(url, {});
  }


  postSaveRecaudacion(data: PagoSolicitudActaRequest): Observable<any> {
    const url = `${this.apitelematico}${this.msGestionSolicitudActo}${this.endpointPostSaveSolicitudActoRecaudacion}`;
    return this.http.post(url, data);
  }

  getReporteAgendamientoSolicitudActoID(id: number): Observable<any> {
    const url = `${this.apitelematico}${this.msGestionNotariasServiceReporteAgendamientoRecaudacion}${this.endpointGetReporteAgendamientoById}/${id}`;
    return this.http.get(url);
  }


  generateComprobantePagoPdf(idSolicitud: number): void {
    const url = `${this.apiPesnot}${this.msPesnotActoService}${this.endpointPostPesnotActoGeneratePdf}/${idSolicitud}`;
    this.http.get(url, { responseType: 'blob' }).subscribe((response: Blob) => {
      const blob = new Blob([response], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      //a.download = `PreInvoice_${idSolicitud}.pdf`;
      a.download = `Comprobante_Pago_${idSolicitud}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  getAllValoresPagados(): Observable<ValoresPagadosResponse[]> {
    return this.http.get<ValoresPagadosResponse[]>(`${this.apitelematico}${this.msgestionnotariasservivce}${this.endpoint_get_valores_pagados_all}`);
  }

  getCajasReporte(idNotaria: string): Observable<any> {
    const params = new HttpParams()
      .set('where[idNotaria]', idNotaria.toString());
    return this.http.get(`${this.apiDashboard}${this.msActualizarEstadoCaja}`, { params });
  }

  getAllValoresPagadosFiltros(params: TableSearchPaginated): Observable<any> {
    let httpParams = new HttpParams()
      .set('page', params.page.toString())
      .set('per_page', params.pageSize.toString())
      .set('sort_by', params.sortBy || '')
      .set('sort_direction', params.sortDirection || '');

    Object.entries(params.searchQuery || {}).forEach(([key, value]) => {
      httpParams = httpParams.set(key, value);
    });

    return this.http.get<any>(`${this.apitelematico}${this.msgestionnotariasservivce}${this.endpoint_get_valores_pagados_filtros}`, {
      params: httpParams
    });
  }


  // Endpoints desarrollados en PHP en el servior api-telematico

  getAllCajasNotaria(idNotaria: number): Observable<any> {
    const params = new HttpParams()
      .set('idNotaria', idNotaria.toString());
    return this.http.get(`${this.apiTeleCaja}/all`, { params });
  }

  storeCajaNotaria(data: any): Observable<any> {
    return this.http.post(`${this.apiTeleCaja}/store`, data);
  }

  toggleStatusCajaNotaria(id: number, toogle: string): Observable<any> {
    return this.http.patch(`${this.apiTeleCaja}/${id}/toggle-status`, { toogle });
  }

  getListNotOpen(idNotaria: number): Observable<any> {
    const params = new HttpParams()
      .set('idNotaria', idNotaria.toString());
    return this.http.get(`${this.apiTeleCaja}/cajas-no-abiertas`, { params });
  }



}
