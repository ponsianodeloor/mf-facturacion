import { Injectable } from '@angular/core';
import {environment} from "../../../environments/environment";
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {VsIngresosMedioPago} from "../interfaces/vs-ingresos-medio-pago";
import {CajaDenominacion} from "../interfaces/caja-denominacion";

@Injectable({
  providedIn: 'root'
})
export class PesnotService {

  private apiPesnot = environment.API_PESNOT;
  private msPesnotService = environment.MS_PESNOT_SERVICE;
  private pesnotActo = environment.PESNOT_ACTO;

  private endpointGetVsIngresosMedioPagoByIdCajaAperturaCierre
    = environment.ENDPOINT_GET_VS_INGRESOS_MEDIO_PAGO_BY_ID_CAJA_APERTURA_CIERRE;

  private endpointPostBulkCreateOrUpdate
    = environment.ENDPOINT_POST_BULK_CREATE_OR_UPDATE;

  constructor(
    private http: HttpClient,
  ) { }

  getIncomePaymentByIdCash(idCashOpeningClosing: number): Observable<VsIngresosMedioPago[]> {
    return this.http.get <VsIngresosMedioPago[]>(
      `${this.apiPesnot}${this.msPesnotService}${this.pesnotActo}${this.endpointGetVsIngresosMedioPagoByIdCajaAperturaCierre}/${idCashOpeningClosing}`);
  }

  postBulkCreateOrUpdate(cajaDenominacion: CajaDenominacion[]): Observable<CajaDenominacion[]> {
    return this.http.post<CajaDenominacion[]>(
      `${this.apiPesnot}${this.msPesnotService}${this.pesnotActo}${this.endpointPostBulkCreateOrUpdate}`, cajaDenominacion);
  }
}
