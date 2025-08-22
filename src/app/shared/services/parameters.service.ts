import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {environment} from "../../../../../mf-solicitud-actos/src/environments/environment";
import {Observable} from "rxjs";
import {Parameters} from "../../../../../mf-solicitud-actos/src/app/shared/interface/parameters";

@Injectable({
  providedIn: 'root'
})
export class ParametersService {
  private readonly serverPesnot = environment.MSSERVER_PESNOT;
  private readonly msNotariasPesnotService = environment.MS_NOTARIAS_PESNOT_SERVICE ;
  private readonly endpointGetparametersByCode = environment.ENDPOINT_GET_PARAMETERS_BY_CODE;
  private readonly date = environment.DATE;

  constructor(
    private http: HttpClient
  ) { }

  getByMaxDate(): Observable<Parameters> {
    const url = `${this.serverPesnot}${this.msNotariasPesnotService}${this.endpointGetparametersByCode}/${this.date}`;
    return this.http.get<Parameters>(url);
  }

}




