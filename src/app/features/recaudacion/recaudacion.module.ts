import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RecaudacionRoutingModule } from './recaudacion-routing.module';
import { AperturaCajaComponent } from './pages/apertura-caja/apertura-caja.component';
import { PrincipalComponent } from './pages/principal/principal.component';

import { BreadcrumsComponent } from '../../shared/components/breadcrums/breadcrums.component';
import { FormPruebaComponent } from './components/forms/form-prueba/form-prueba.component';

@NgModule({
  declarations: [
    AperturaCajaComponent,
    PrincipalComponent
  ],
  imports: [
    CommonModule,
    RecaudacionRoutingModule,
    BreadcrumsComponent,
    FormPruebaComponent
  ]
})
export class RecaudacionModule { }
