import { Injectable } from '@angular/core';
import { environment } from "../../../environments/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { DenominacionPayload } from '../../shared/interfaces/cajaDenominacionInterface';
import { CajaAperturaCierre } from '../../shared/interfaces/cajaAperturaCierre';
import { Iva } from '../interfaces/pago-solicitud.interface';
import {ValoresPagadosResponse} from '../../features/reporte-recaudacion/api/valores-pagados'

@Injectable({
  providedIn: 'root'
})
export class RecaudacionService {

  private apitelematico = environment.API_TELEMATICO;
  private msgestionnotariasservivce = environment.MS_GESTION_NOTARIAS_SERVIVCE;
  private msParametrosSistemaPesnot = environment.MS_PARAMETROS_SISTEMA_PESNOT;
  private endpointreporteagendamiento = environment.ENDPOINT_REPORTE_AGENDAMIENTO;

  private apiUrl = environment.API;
  private apiDashboard = environment.API_DASHBOARD;
  private msCajaDenominacion = environment.MS_DENOMINACION;
  private msAperturaCierre = environment.MS_APERTURACIERRA;

 private endpointGetIva = environment.ENDPOINT_GET_IVA;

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
    console.log('Res= ', this.http.get(`${this.apiUrl}/catalogo-pesnot`));

    return this.http.get(`${this.apiUrl}/catalogo-pesnot`);
  }

  putDenominacion(payload: DenominacionPayload): Observable<any> {
    console.log('Res= ', this.http.post(`${this.apiDashboard}${this.msCajaDenominacion}`, payload));
    return this.http.post(`${this.apiDashboard}${this.msCajaDenominacion}`, payload);
  }

  postCajaAperturaCierre(payload: CajaAperturaCierre): Observable<any> {
    return this.http.post(`${this.apiDashboard}${this.msAperturaCierre}`, payload);
  }

  getIvaRate(): Observable<Iva> {
    return this.http.get<Iva>(
        `${this.apitelematico}${this.msParametrosSistemaPesnot}${this.endpointGetIva}`
    );
  }

  getAllValoresPagados(): Observable<ValoresPagadosResponse> {
    return this.http.get<ValoresPagadosResponse>(`${this.apitelematico}${this.msgestionnotariasservivce}/valores-pagados/all`);
  }

}
