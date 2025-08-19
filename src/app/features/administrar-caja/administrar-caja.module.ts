import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdministrarCajaRoutingModule } from './administrar-caja-routing.module';
import { PrincipalComponent } from './pages/principal/principal.component';

import { BreadcrumsComponent } from '../../shared/components/breadcrums/breadcrums.component';
import { TablaSearchComponent } from '../../shared/components/tabla-search/tabla-search.component';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';

@NgModule({
  declarations: [
    PrincipalComponent
  ],
  imports: [
    CommonModule,
    AdministrarCajaRoutingModule,
    BreadcrumsComponent,
    TablaSearchComponent,
    MatButtonModule,
    MatIconModule,
    MatDialogModule
  ]
})
export class AdministrarCajaModule { }
