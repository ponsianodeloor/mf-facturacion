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
  idNotaria = 0;
  idCajero = 0;

  constructor(
    private router: Router,
    private recaudacionService: RecaudacionService,
    private toastr: ToastrService,
  ) {

  }

  ngOnInit(): void {
    this.obtenerIdNotaria();
    this.obtenerIdCajero();
    this.validacionCajaAbiertaNotariaPersona();
    this.cargarCajas();
  }

  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Recaudaciones', active: true }
  ];

  validacionCajaAbiertaNotariaPersona(): void {
    const validacion = {
      idNotaria: this.idNotaria,
      idCajero: this.idCajero
    }
    this.recaudacionService.validarCajaAbierta(validacion).subscribe({
      next: (value) => {
        if (value.tieneCajaAbierta) {
          this.router.navigate(['/facturacion/recaudacion']);
          this.toastr.error('No se puede aperturar una caja que ya está abierta', 'Error');
        }
      },
      error: (err) => {
        console.log(err)
      }
    })
  }

  obtenerIdNotaria(): void {
    try {
      const userSelected = localStorage.getItem('userSelected');
      if (userSelected) {
        const user = JSON.parse(userSelected);
        this.idNotaria = user.idNotaria || 0;
      }
    } catch (error) {
      console.error('Error al obtener idNotaria:', error);
      this.idNotaria = 0;
    }
  }

  obtenerIdCajero(): void {
    try {
      const idPersona = localStorage.getItem('idPersona');
      console.log(idPersona)
      if (idPersona) {
        this.idCajero = Number(idPersona);
      }
    } catch (error) {
      console.error('Error al obtener idCajero:', error);
      this.idCajero = 0;
    }
  }

  cargarCajas(): void {
    if (this.idNotaria > 0) {
      this.recaudacionService.getListNotOpen(this.idNotaria).subscribe({
        next: (value) => {
          this.cajas = value && typeof value === 'object' ? Object.values(value) : [];
        },
        error: (err) => {
          console.error('Error al cargar cajas:', err);
          this.toastr.error('Error al cargar las cajas', 'Error');
          this.cajas = [];
        },
      });
    } else {
      console.warn('idNotaria no válido:', this.idNotaria);
      this.cajas = [];
    }
  }
}
