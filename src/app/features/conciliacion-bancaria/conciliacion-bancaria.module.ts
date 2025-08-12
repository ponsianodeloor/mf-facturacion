import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ConciliacionBancariaRoutingModule } from './conciliacion-bancaria-routing.module';
import { PrincipalComponent } from './pages/principal/principal.component';

// Shared components
import { BreadcrumsComponent } from '../../shared/components/breadcrums/breadcrums.component';
import { PanelIzquierdoComponent } from './components/panel-izquierdo/panel-izquierdo.component';


// Angular Material imports
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

@NgModule({
  declarations: [
    PrincipalComponent
  ],
  imports: [
    CommonModule,
    ConciliacionBancariaRoutingModule,
    // Angular Material modules
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatInputModule,
    MatFormFieldModule,
    BreadcrumsComponent,
    PanelIzquierdoComponent
  ]
})
export class ConciliacionBancariaModule { }
