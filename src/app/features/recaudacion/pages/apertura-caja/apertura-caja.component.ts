import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import { Caja } from '../../../administrar-caja/api/caja';

@Component({
  selector: 'app-apertura-caja',
  templateUrl: './apertura-caja.component.html',
  styleUrl: './apertura-caja.component.scss'
})
export class AperturaCajaComponent implements OnInit {

  cajas: Caja[] = [];
  cajaSeleccionada: Caja | null = null;

  constructor(
    private router: Router,
  ) {

  }

  ngOnInit(): void {
    this.cargarCajas();
  }

  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Recaudaciones', active: true }
  ];

  cargarCajas(): void {
    this.cajas = [
      { id: 1, nombre: 'Caja Principal', idNotaria: 1, estado: 1 },
      { id: 2, nombre: 'Caja Secundaria', idNotaria: 1, estado: 1 },
      { id: 3, nombre: 'Caja de Emergencia', idNotaria: 1, estado: 1 }
    ];
  }

  onCajaChange(event: any): void {
    const cajaId = event.target.value;
    this.cajaSeleccionada = this.cajas.find(caja => caja.id === Number(cajaId)) || null;
    console.log('Caja seleccionada:', this.cajaSeleccionada);
  }
}
