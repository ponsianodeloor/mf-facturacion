import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CatalogoService {

  private apiUrl = environment.API;

  constructor(private http: HttpClient) { }

  getCatalogo(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/catalogo/${id}`);
  }
}
