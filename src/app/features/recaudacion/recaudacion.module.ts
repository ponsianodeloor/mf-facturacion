import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RecaudacionRoutingModule } from './recaudacion-routing.module';
import { AperturaCajaComponent } from './pages/apertura-caja/apertura-caja.component';
import { CerrarCajaComponent } from './pages/cerrar-caja/cerrar-caja.component';
import { PrincipalComponent } from './pages/principal/principal.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDivider } from "@angular/material/divider";
import { MatIcon } from "@angular/material/icon";


@NgModule({
  declarations: [
    AperturaCajaComponent,
    CerrarCajaComponent,
    PrincipalComponent
  ],
  imports: [
    CommonModule,
    RecaudacionRoutingModule,
    FormsModule, MatFormFieldModule, MatSelectModule, MatInputModule, MatButtonModule,
    MatDivider,
    MatIcon
]
})
export class RecaudacionModule { }
