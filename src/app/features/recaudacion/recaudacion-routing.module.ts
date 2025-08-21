import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PrincipalComponent } from './pages/principal/principal.component';
import { AperturaCajaComponent } from './pages/apertura-caja/apertura-caja.component';
import { CerrarCajaComponent } from './pages/cerrar-caja/cerrar-caja.component';
import {
  CloseAccountingCashPageComponent
} from "./pages/close-accounting-cash-page/close-accounting-cash-page.component";

const routes: Routes = [
  { path: '', component: PrincipalComponent},
  { path: 'aperturar-caja', component: AperturaCajaComponent},
  { path: 'cerrar-caja', component: CloseAccountingCashPageComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RecaudacionRoutingModule { }
