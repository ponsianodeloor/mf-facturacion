import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CatalogoAuxiliarService {

  private apiUrl = environment.API_TELEMATICO + environment.MS_CATALOGO_AUXILIAR;

  constructor(private http: HttpClient) { }

  getCatalogoAuxiliar(nemonico: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/by-nemonico-padre/${nemonico}`);
  }
}
