import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RecaudacionRoutingModule } from './recaudacion-routing.module';
import { AperturaCajaComponent } from './pages/apertura-caja/apertura-caja.component';
import { CerrarCajaComponent } from './pages/cerrar-caja/cerrar-caja.component';
import { PrincipalComponent } from './pages/principal/principal.component';

import { BreadcrumsComponent } from '../../shared/components/breadcrums/breadcrums.component';
import { FormPruebaComponent } from './components/forms/form-prueba/form-prueba.component';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {TablaSearchComponent} from "../../shared/components/tabla-search/tabla-search.component";
import {MatIcon, MatIconModule} from "@angular/material/icon";
import {MatButton, MatIconButton} from "@angular/material/button";
import {MatFormField, MatLabel} from "@angular/material/form-field";
import {
  MatDatepicker,
  MatDatepickerInput,
  MatDatepickerModule,
  MatDatepickerToggle
} from "@angular/material/datepicker";
import {MatInput} from "@angular/material/input";
import {MatOption, MatSelect} from "@angular/material/select";
import {MatSelectSearchComponent} from "ngx-mat-select-search";
import {MAT_DATE_LOCALE, MatNativeDateModule} from "@angular/material/core";
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule }      from '@angular/material/input';
import { MatSelectModule }     from '@angular/material/select';
import { MatButtonModule }     from '@angular/material/button';
import {MatDivider} from "@angular/material/divider";
import {MatPaginator} from "@angular/material/paginator";
import {CedulaInputDirective} from "../../core/validator/input-directives";
import {MatTooltip} from "@angular/material/tooltip";
import { MatTableModule } from '@angular/material/table';
import { NumericoDirective } from '../../core/validator/input-directives';
import {CdkTableModule} from '@angular/cdk/table';

@NgModule({
  declarations: [
    AperturaCajaComponent,
    CerrarCajaComponent,
    PrincipalComponent
  ],
  imports: [
    CommonModule,
    RecaudacionRoutingModule,
    BreadcrumsComponent,
    FormPruebaComponent,
    FormsModule,
    TablaSearchComponent,
    MatIcon,
    MatButton,
    MatFormField,
    ReactiveFormsModule,
    MatDatepickerInput,
    MatInput,
    MatDatepickerToggle,
    MatDatepicker,
    MatSelect,
    MatSelectSearchComponent,
    MatOption,
    MatIconButton,
    MatLabel,
    MatNativeDateModule,
    MatIconModule,
    MatDatepickerModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    CommonModule,
    RecaudacionRoutingModule,
    FormsModule, MatFormFieldModule, MatSelectModule, MatInputModule, MatButtonModule,
    MatDivider,
    MatIcon, MatPaginator, CedulaInputDirective, MatTooltip, MatTableModule,
    NumericoDirective, CdkTableModule
],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'es-EC' },
  ],
})
export class RecaudacionModule { }
