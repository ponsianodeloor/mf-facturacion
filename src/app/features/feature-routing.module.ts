import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'notaria',
    loadChildren: () => import('./depositos-notaria/depositos-notaria.module').then(m => m.DepositosNotariaModule)
  },
  {
    path: 'notarial-conciliacion',
    loadChildren: () => import('./conciliacion-bancaria/conciliacion-bancaria.module').then(m => m.ConciliacionBancariaModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FeatureRoutingModule { }
