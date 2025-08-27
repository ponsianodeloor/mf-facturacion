import { Injectable } from '@angular/core';
import {environment} from "../../../environments/environment";
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {AuxCatalogByFatherMnemonic} from "../interfaces/aux-catalog-by-father-mnemonic";
import {ValidarCajaAbierta, ValidarCajaAbiertaResponse} from "../interfaces/validar-caja-abierta";
import {CajaAperturaCierre} from "../interfaces/caja-apertura-cierre";

@Injectable({
  providedIn: 'root'
})
export class GestionNotariasService {

  private apiTelematico = environment.API_TELEMATICO;
  private msGestionNotariasService = environment.MS_GESTION_NOTARIAS_SERVICE;
  private catalogoAuxiliar = environment.CATALOGO_AUXILIAR;
  private cajaAperturaCierre = environment.CAJA_APERTURA_CIERRE;

  private endpointGetByNemonicoPadre = environment.ENDPOINT_GET_BY_NEMONICO_PADRE;
  private endpointGetByNemonico = environment.ENDPOINT_GET_BY_NEMONICO;
  private endpointPostValidarCajaAbierta = environment.ENDPOINT_POST_VALIDAR_CAJA_ABIERTA;

  constructor(
    private http: HttpClient,
  ) { }

  getByMnemonicFather(fatherMnemonic: string): Observable<AuxCatalogByFatherMnemonic[]> {
    return this.http.get <AuxCatalogByFatherMnemonic[]>(
      `${this.apiTelematico}${this.msGestionNotariasService}${this.catalogoAuxiliar}${this.endpointGetByNemonicoPadre}/${fatherMnemonic}`);
  }

  getByMnemonic(mnemonic: string): Observable<AuxCatalogByFatherMnemonic> {
    return this.http.get <AuxCatalogByFatherMnemonic>(
      `${this.apiTelematico}${this.msGestionNotariasService}${this.catalogoAuxiliar}${this.endpointGetByNemonico}/${mnemonic}`);
  }

  postValidateOpenCash(validarCajaAbierta: ValidarCajaAbierta): Observable<ValidarCajaAbiertaResponse> {
    return this.http.post<ValidarCajaAbiertaResponse>(
      `${this.apiTelematico}${this.msGestionNotariasService}${this.cajaAperturaCierre}${this.endpointPostValidarCajaAbierta}`,
      validarCajaAbierta
    );
  }

  postCloseCash(id: number, cajaAperturaCierre: CajaAperturaCierre): Observable<any> {
    return this.http.post<any>(
      `${this.apiTelematico}${this.msGestionNotariasService}${this.cajaAperturaCierre}/` + id + `/cerrar`,
      cajaAperturaCierre
    );
  }
}
