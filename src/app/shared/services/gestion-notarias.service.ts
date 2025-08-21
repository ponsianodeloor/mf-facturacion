import { Injectable } from '@angular/core';
import {environment} from "../../../environments/environment";
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {AuxCatalogByFatherMnemonic} from "../interfaces/aux-catalog-by-father-mnemonic";

@Injectable({
  providedIn: 'root'
})
export class GestionNotariasService {

  private apiTelematico = environment.API_TELEMATICO;
  private msGestionNotariasService = environment.MS_GESTION_NOTARIAS_SERVICE;
  private catalogoAuxiliar = environment.EP_CATALOGO_AUXILIAR;

  private endpointGetByNemonicoPadre = environment.ENDPOINT_GET_BY_NEMONICO_PADRE;

  constructor(
    private http: HttpClient,
  ) { }

  getByMnemonicFather(fatherMnemonic: string): Observable<AuxCatalogByFatherMnemonic[]> {
    return this.http.get <AuxCatalogByFatherMnemonic[]>(
      `${this.apiTelematico}${this.msGestionNotariasService}${this.catalogoAuxiliar}${this.endpointGetByNemonicoPadre}/${fatherMnemonic}`);
  }
}
