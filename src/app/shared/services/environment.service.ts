import { Injectable } from '@angular/core';
import {environment} from "../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class EnvironmentService {

  constructor() { }

  getDenominationCoin(): string {
    return environment.NEMONICO_DENOMINACION_MONEDA;
  }

  getDenominationDollar(): string {
    return environment.NEMONICO_DENOMINACION_DOLAR;
  }

  getCloseCash(): string {
    return environment.NEMONICO_CAJA_CERRADA;
  }
}
