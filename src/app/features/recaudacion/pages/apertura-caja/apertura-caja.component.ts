import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import { Caja } from '../../../administrar-caja/api/caja';
import { RecaudacionService } from '../../../../shared/services/recaudacion.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-apertura-caja',
  templateUrl: './apertura-caja.component.html',
  styleUrl: './apertura-caja.component.scss'
})
export class AperturaCajaComponent implements OnInit {

  cajas: Caja[] = [];
  cajaSeleccionada: Caja | null = null;
  idNotaria = JSON.parse(localStorage.getItem('userSelected')).idNotaria || 0;

  constructor(
    private router: Router,
    private recaudacionService: RecaudacionService,
    private toastr: ToastrService,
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
    this.recaudacionService.getAllCajasNotaria(this.idNotaria).subscribe({
      next: (value) => {
        console.log(value)
      },
      error:(err) =>{
        console.log(err)
      },
    });
  }

  onCajaChange(event: any): void {
    const cajaId = event.target.value;
    this.cajaSeleccionada = this.cajas.find(caja => caja.id === Number(cajaId)) || null;
    console.log('Caja seleccionada:', this.cajaSeleccionada);
  }
}
