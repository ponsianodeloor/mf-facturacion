import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DenominacionPayload } from '../../shared/interfaces/cajaDenominacionInterface';
import { CajaAperturaCierre } from '../../shared/interfaces/cajaAperturaCierre';

@Injectable({
  providedIn: 'root'
})
export class RecaudacionService {

  private apiUrl = environment.API;
  private apiDashboard = environment.API_DASHBOARD;
  private msCajaDenominacion = environment.MS_DENOMINACION;
  private msAperturaCierre = environment.MS_APERTURACIERRA;

  constructor(private http: HttpClient) { }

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


}
