import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReporteRecaudacionRoutingModule } from './reporte-recaudacion-routing.module';
import { PrincipalComponent } from './pages/principal/principal.component';

import { BreadcrumsComponent } from '../../shared/components/breadcrums/breadcrums.component';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import { MatFormFieldModule } from '@angular/material/form-field';
import {MatFormField, MatLabel} from "@angular/material/form-field";
import {
  MatDatepicker,
  MatDatepickerInput,
  MatDatepickerModule,
  MatDatepickerToggle
} from "@angular/material/datepicker";
import {MatIcon, MatIconModule} from "@angular/material/icon";
import {MAT_DATE_LOCALE, MatNativeDateModule} from "@angular/material/core";
import { MatInputModule }      from '@angular/material/input';
import { MatSelectModule }     from '@angular/material/select';
import { MatButtonModule }     from '@angular/material/button';
import {TablaSearchComponent} from "../../shared/components/tabla-search/tabla-search.component";

@NgModule({
  declarations: [
    PrincipalComponent
  ],
  imports: [
    CommonModule,
    ReporteRecaudacionRoutingModule,
    BreadcrumsComponent,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatLabel,
    MatDatepicker,
    MatDatepickerInput,
    MatDatepickerToggle,
    ReactiveFormsModule,
    MatIcon,
    MatDatepickerModule,
    MatNativeDateModule,
    FormsModule,
    MatFormField,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    TablaSearchComponent,
  ],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'es-EC' },
  ],
})
export class ReporteRecaudacionModule { }
