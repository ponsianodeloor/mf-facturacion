import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {AuxCatalogByFatherMnemonic} from "../interfaces/aux-catalog-by-father-mnemonic";

@Injectable({
  providedIn: 'root'
})
export class CatalogoAuxiliarService {

  private apiUrl = environment.API_TELEMATICO + environment.MS_GESTION_NOTARIAS_SERVICE + environment.EP_CATALOGO_AUXILIAR;

  constructor(private http: HttpClient) { }

  getCatalogoAuxiliar(nemonico: string): Observable<AuxCatalogByFatherMnemonic[]> {
    return this.http.get <AuxCatalogByFatherMnemonic[]> (`${this.apiUrl}/by-nemonico-padre/${nemonico}`);
  }
}
