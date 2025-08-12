import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { DepositosNotariaRoutingModule } from './depositos-notaria-routing.module';
import { PrincipalComponent } from './pages/principal/principal.component';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { BreadcrumsComponent } from '../../shared/components/breadcrums/breadcrums.component';
import { TablaSearchComponent } from '../../shared/components/tabla-search/tabla-search.component';


@NgModule({
  declarations: [
    PrincipalComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DepositosNotariaRoutingModule,
    BreadcrumsComponent,
    TablaSearchComponent,
    MatButtonModule,
    MatIconModule
  ]
})
export class DepositosNotariaModule { }
