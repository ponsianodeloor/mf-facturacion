import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

const routes: Routes = [
  {
    path: 'recaudacion',
    loadChildren: () => import('./recaudacion/recaudacion.module').then(m => m.RecaudacionModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes), CommonModule,
    FormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule],
  exports: [RouterModule]
})
export class FeatureRoutingModule { }
