import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TableSearchPaginated } from '../../shared/components/tabla-search/table'

@Injectable({
  providedIn: 'root'
})
export class DepositosNotariaService {
  private baseUrl = environment.API_PESNOT + environment.MS_PESNOT_SERVICE + '/pesnot-acto/api/v1/depositos-notaria';
  private apiUrlTele = environment.API_TELEMATICO + environment.MS_GESTION_NOTARIAS_SERVIVCE + '/depositos-notaria';

  constructor(private http: HttpClient) { }

  obtenerPorId(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}`);
  }

  obtenerTodos(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }

  buscarConFiltros(filtros: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/buscar`, filtros);
  }

  obtenerPorNotaria(
    idNotaria: number,
    page: number = 0,
    size: number = 10,
    sortBy: string = 'id',
    sortDirection: string = 'desc',
    estadoConciliacion?: string,
    fechaInicio?: Date,
    fechaFin?: Date,
    cedulaDepositante?: string,
    numeroDeposito?: string
  ): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);

    if (estadoConciliacion) {
      params = params.set('estadoConciliacion', estadoConciliacion);
    }
    if (fechaInicio) {
      params = params.set('fechaInicio', fechaInicio.toISOString().split('T')[0]);
    }
    if (fechaFin) {
      params = params.set('fechaFin', fechaFin.toISOString().split('T')[0]);
    }
    if (cedulaDepositante) {
      params = params.set('cedulaDepositante', cedulaDepositante);
    }
    if (numeroDeposito) {
      params = params.set('numeroDeposito', numeroDeposito);
    }

    return this.http.get(`${this.baseUrl}/notaria/${idNotaria}`, { params });
  }

  obtenerPorEstadoConciliacion(estado: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/estado-conciliacion/${estado}`);
  }

  obtenerPorRangoFechas(fechaInicio: Date, fechaFin: Date): Observable<any[]> {
    const params = new HttpParams()
      .set('fechaInicio', fechaInicio.toISOString().split('T')[0])
      .set('fechaFin', fechaFin.toISOString().split('T')[0]);

    return this.http.get<any[]>(`${this.baseUrl}/rango-fechas`, { params });
  }

  obtenerPorNumeroDeposito(numeroDeposito: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/numero/${numeroDeposito}`);
  }

  obtenerPorCedula(cedula: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/cedula/${cedula}`);
  }

  obtenerSumaMontosPorNotaria(idNotaria: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/notaria/${idNotaria}/suma-montos`);
  }

  contarPorNotaria(idNotaria: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/notaria/${idNotaria}/contar`);
  }

  crear(deposito: any): Observable<any> {
    return this.http.post(this.baseUrl, deposito);
  }

  actualizar(id: number, deposito: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, deposito);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  cambiarEstadoConciliacion(id: number, nuevoEstado: string): Observable<any> {
    const params = new HttpParams().set('nuevoEstado', nuevoEstado);
    return this.http.patch(`${this.baseUrl}/${id}/estado-conciliacion`, null, { params });
  }

  obtenerDepositosTelematicos(params: TableSearchPaginated, allSearch?: string): Observable<any> {
    let httpParams = new HttpParams()
      .set('page', params.page.toString())
      .set('per_page', params.pageSize.toString())
      .set('sort_by', params.sortBy || '')
      .set('sort_direction', params.sortDirection || '');

    Object.entries(params.searchQuery || {}).forEach(([key, value]) => {
      httpParams = httpParams.set(key, value as string);
    });

    if (allSearch != null && allSearch != '') {
      httpParams = httpParams.set('search', allSearch);
    }
    return this.http.get<any>(`${this.apiUrlTele}`, { params: httpParams });
  }

  getFuncionariosNotaria(idNotaria: number): Observable<any[]>{
    let params = new HttpParams()
    .set('idNotaria', idNotaria.toString())
    return this.http.get<any[]>(`${this.apiUrlTele}/funcionarios`, {params})
  }
}
