import { Injectable } from '@angular/core';
import {environment} from "../../../environments/environment";
import {HttpClient} from "@angular/common/http";

@Injectable({
  providedIn: 'root'
})
export class GestionNotariasService {

  private apiTelematico = environment.API_TELEMATICO;
  private msGestionNotariasService = environment.MS_GESTION_NOTARIAS_SERVICE;
  private catalgoAuxiliar = environment.MS_CATALOGO_AUXILIAR;

  private endpointGetByNemonicoPadre = environment.ENDPOINT_GET_BY_NEMONICO_PADRE;

  constructor(
    private http: HttpClient,
  ) { }
}
