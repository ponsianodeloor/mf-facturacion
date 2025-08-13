import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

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
    RecaudacionRoutingModule,
    MatDialogModule,
    MatButtonModule
  ]
})
export class RecaudacionModule { }
