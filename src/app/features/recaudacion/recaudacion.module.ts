import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RecaudacionRoutingModule } from './recaudacion-routing.module';
import { AperturaCajaComponent } from './pages/apertura-caja/apertura-caja.component';
import { PrincipalComponent } from './pages/principal/principal.component';


@NgModule({
  declarations: [
    AperturaCajaComponent,
    PrincipalComponent
  ],
  imports: [
    CommonModule,
    RecaudacionRoutingModule
  ]
})
export class RecaudacionModule { }
