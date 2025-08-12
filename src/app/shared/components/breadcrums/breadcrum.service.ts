import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BreadcrumService {

  urlApiSSO = 'https://desa-api.funcionjudicial.gob.ec/SSO-AUTHORIZATION-SERVICE/api/authorization/rol-componente/por-id-puesto-y-nivel';
  urlApiCatalogo = 'https://desa-api.funcionjudicial.gob.ec/EVA-CATALOG-SERVICE/api/catalogo/catalog/query/obtenerPorNemonico/SISTEMA';

  constructor(private http: HttpClient) { }

  getBreadcrums(idPuesto: number, idCatalogoNivelComponente: number): Observable<any[]> {
    let params = new HttpParams();
    params = params.append('idPuesto', idPuesto.toString());
    params = params.append('idCatalogoNivelComponente', idCatalogoNivelComponente.toString());
    return this.http.get<any[]>(this.urlApiSSO, { params });
  }

  getBreadcrumsByUrl(url: string): Observable<any[]> {
    return this.http.get<any[]>(url);
  }
}
