import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {environment} from "../../../environments/environment";
import {Parameters} from "../interfaces/parameters";

@Injectable({
  providedIn: 'root'
})
export class ParametersService {
  private readonly serverPesnot = environment.API_PESNOT;
  private readonly msNotariasPesnotService = environment.NOTARIAS_SERVICE_PESNOT ;
  private readonly endpointGetparametersByCode = environment.ENDPOINT_GET_PARAMETERS_BY_CODE;
  private readonly date = environment.DATE_FACTURA;

  constructor(
    private http: HttpClient
  ) { }

  getByMaxDate(): Observable<Parameters> {
    const url = `${this.serverPesnot}${this.msNotariasPesnotService}${this.endpointGetparametersByCode}/${this.date}`;
    return this.http.get<Parameters>(url);
  }

}




