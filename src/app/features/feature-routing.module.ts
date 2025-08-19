import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'recaudacion',
    loadChildren: () => import('./recaudacion/recaudacion.module').then(m => m.RecaudacionModule)
  },
  {
    path: 'reporte-recaudacion',
    loadChildren: () => import('./reporte-recaudacion/reporte-recaudacion.module').then(m => m.ReporteRecaudacionModule)
  },
  {
    path: 'administrar-caja',
    loadChildren: () => import('./administrar-caja/administrar-caja.module').then(m => m.AdministrarCajaModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FeatureRoutingModule { }
