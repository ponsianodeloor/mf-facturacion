import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { map, Observable } from 'rxjs';

export interface Certificado {
  emitidoPara: string;
  emitidoPor: string;
  validoDesde: string;
  validoHasta: string;
  fechaFirma: string;
  fechaRevocado?: string;
  certificadoVigente: boolean;
  clavesUso: string;
  fechaSelloTiempo?: string;
  integridadFirma: boolean;
  razonFirma?: string;
  localizacion?: string;
  cedula?: string;
  nombre?: string;
  apellido?: string;
  institucion?: string;
  cargo?: string;
  entidadCertificadora: string;
  serial: string;
  selladoTiempo?: boolean;
  certificadoDigitalValido: boolean;
}

export interface ElectronicSignature {
  firmasValidas:       boolean;
  integridadDocumento: boolean;
  error:               string;
  certificado:         Certificado[];
}

@Injectable({
  providedIn: 'root'
})
export class FileService {

  private apiUrlFiles = environment.API_PESNOT + environment.REPOSITORIO_SERVICE;
  private apiUrlParams = environment.API_PESNOT + environment.NOTARIAS_SERVICE_PESNOT;
  private apiSign = environment.API_PESNOT + environment.MICROSERVICE_CJ_FIRMA_ELECTRONICA

  constructor(
    private http: HttpClient,
  ) { }

  storeFileSolicitud(file: File): Observable<string> {
    const url = `${this.apiUrlFiles}/repositorio-service/repositorio-service-command/guardarArchivoServidor`;
    const formData: FormData = new FormData();
    formData.append('file', file, file.name);
    formData.append('tipoArchivo', 'pdf');
    formData.append('nombreSistema', 'notarial');
    const headers = new HttpHeaders({ Accept: 'text/plain' });
    return this.http
      .post(url, formData, { headers, responseType: 'text' })
      .pipe(map((response) => response));
  }

  paramsFileStore(): Observable<any> {
    const url = `${this.apiUrlParams}/pesnot/query/parametros_sistema/codigo/TAMANO_MAXIMO_PERMITIDO`;
    return this.http.get(url, { responseType: 'json' });
  }

  /**
   * @description Upload a file to the server
   * @param file - The file to upload
   * @returns Observable<ElectronicSignature>
   */
  uploadFileToValidateElectronicSign(file: File) {
    const formData = new FormData();
    formData.append('documento', file);
    return this.http.post<ElectronicSignature>(
      `${this.apiSign}/cj-firma-electronica/mintel/validarFirma`,
      formData
    );
  }

}
