import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import { Caja } from '../../../administrar-caja/api/caja';
import { RecaudacionService } from '../../../../shared/services/recaudacion.service';
import { ToastrService } from 'ngx-toastr';
import { CatalogoAuxiliarService } from '../../../../shared/services/catalogo-auxiliar.service';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-apertura-caja',
  templateUrl: './apertura-caja.component.html',
  styleUrl: './apertura-caja.component.scss'
})
export class AperturaCajaComponent implements OnInit {

  cajas: Caja[] = [];
  idNotaria = 0;
  idCajero = 0;
  estadoApertura = 0;
  monedas: any[] = [];
  billetes: any[] = [];
  totalMonedas: number = 0;
  totalBilletes: number = 0;
  totalGeneral: number = 0;
  cajaSeleccionada: any = "";
  now_date = new Date().toLocaleDateString('es-ES', {day: '2-digit', month: '2-digit', year: 'numeric'});

  // Columnas para cdk-table
  displayedColumnsMonedas: string[] = ['denominacion', 'cantidad', 'subtotal'];
  displayedColumnsBilletes: string[] = ['denominacion', 'cantidad', 'subtotal'];

  constructor(
    private router: Router,
    private recaudacionService: RecaudacionService,
    private toastr: ToastrService,
    private catalogoAuxiliarService: CatalogoAuxiliarService
  ) {}

  ngOnInit(): void {
    this.obtenerIdNotaria();
    this.obtenerIdCajero();
    //this.validacionCajaAbiertaNotariaPersona();
    this.cargarCatalogoDeMonedaBillete();
    this.cargarCatalogoDeEstadoCajaApertura();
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
          this.toastr.info('Usted ya tiene una caja abierta.', 'Info');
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

  cargarCatalogoDeMonedaBillete(): void {
    this.catalogoAuxiliarService.getCatalogoAuxiliar(environment.V_MONEY_DENOMINACIONES_MONEDA).subscribe({
      next: (value) => {
        value.sort((a, b) => a.orden - b.orden);
        this.monedas = value;
      },
      error: (err) => {
        console.error('Error al cargar el catalogo de moneda billete:', err);
      }
    });
    this.catalogoAuxiliarService.getCatalogoAuxiliar(environment.V_MONEY_DENOMINACIONES_BILLETE).subscribe({
      next: (value) => {
        value.sort((a, b) => a.orden - b.orden);
        this.billetes = value;
      },
      error: (err) => {
        console.error('Error al cargar el catalogo de moneda billete:', err);
      }
    });
  }

  cargarCatalogoDeEstadoCajaApertura(): void {
    this.catalogoAuxiliarService.getCatalogoAuxiliar(environment.NEMONICO_ESTADO_CAJA).subscribe({
      next: (value) => {
        this.estadoApertura = value.find((item) => item.nemonico === 'CAJA_ABIERTA').id
      },
      error: (err) => {
        console.error('Error al cargar el catalogo de moneda billete:', err);
      }
    })
  }

  calcularTotalMonedas(): void {
    this.totalMonedas = 0;
    this.monedas.forEach(moneda => {
      const cantidad = this.obtenerCantidadMoneda(moneda.id);
      const valor = parseFloat(moneda.nombre);
      const subtotal = cantidad * valor;

      // Actualizar el subtotal en la vista
      const subtotalElement = document.getElementById(`subtotal-moneda-${moneda.id}`);
      if (subtotalElement) {
        subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
      }

      this.totalMonedas += subtotal;
    });

    // Actualizar el total de monedas en la vista
    const totalMonedasElement = document.querySelector('.total-monedas');
    if (totalMonedasElement) {
      totalMonedasElement.textContent = `$${this.totalMonedas.toFixed(2)}`;
    }

    this.calcularTotalGeneral();
  }

  calcularTotalBilletes(): void {
    this.totalBilletes = 0;
    this.billetes.forEach(billete => {
      const cantidad = this.obtenerCantidadBillete(billete.id);
      const valor = parseFloat(billete.nombre);
      const subtotal = cantidad * valor;

      // Actualizar el subtotal en la vista
      const subtotalElement = document.getElementById(`subtotal-billete-${billete.id}`);
      if (subtotalElement) {
        subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
      }

      this.totalBilletes += subtotal;
    });

    // Actualizar el total de billetes en la vista
    const totalBilletesElement = document.querySelector('.total-billetes');
    if (totalBilletesElement) {
      totalBilletesElement.textContent = `$${this.totalBilletes.toFixed(2)}`;
    }

    this.calcularTotalGeneral();
  }

  calcularTotalGeneral(): void {
    this.totalGeneral = this.totalMonedas + this.totalBilletes;

    // Actualizar el total general en la vista
    const totalGeneralElement = document.querySelector('.total-general-amount');
    if (totalGeneralElement) {
      totalGeneralElement.textContent = `$${this.totalGeneral.toFixed(2)}`;
    }
  }

  private obtenerCantidadMoneda(idMoneda: number): number {
    const input = document.getElementById(`cantidad-moneda-${idMoneda}`) as HTMLInputElement;
    return input ? parseInt(input.value) || 0 : 0;
  }

  private obtenerCantidadBillete(idBillete: number): number {
    const input = document.getElementById(`cantidad-billete-${idBillete}`) as HTMLInputElement;
    return input ? parseInt(input.value) || 0 : 0;
  }

  limpiarSeleccion(): void {
    this.cajaSeleccionada = "";
  }

  abrirCaja(): void {
    if (this.cajaSeleccionada) {
      const datosAperturaCaja = {
        caja: {
          id: this.cajaSeleccionada,
          nombre: this.cajas.find(c => c.id === this.cajaSeleccionada)?.nombre || 'N/A'
        },
        denominaciones: {
          monedas: this.monedas.map(moneda => ({
            id: moneda.id,
            orden: moneda.orden,
            cantidad: this.obtenerCantidadMoneda(moneda.id),
          })),
          billetes: this.billetes.map(billete => ({
            id: billete.id,
            orden: billete.orden,
            cantidad: this.obtenerCantidadBillete(billete.id),
          }))
        },
        totales: {
          totalMonedas: this.totalMonedas,
          totalBilletes: this.totalBilletes,
          totalGeneral: this.totalGeneral
        },
        timestamp: new Date().toISOString(),
        datosFormulario: this.obtenerDatosFormulario()
      };
      if(datosAperturaCaja.totales.totalGeneral === 0) {
        this.toastr.warning('No puede abrir una caja en $0.00')
      }else console.log('Datos de Apertura de Caja:', datosAperturaCaja);
    }
  }

  obtenerDatosFormulario(): any {
    const datosMonedas = this.monedas.map(moneda => ({
      idMoneda: moneda.id,
      cantidad: this.obtenerCantidadMoneda(moneda.id),
      valor: parseFloat(moneda.nombre),
      subtotal: this.obtenerCantidadMoneda(moneda.id) * parseFloat(moneda.nombre)
    }));

    const datosBilletes = this.billetes.map(billete => ({
      idBillete: billete.id,
      cantidad: this.obtenerCantidadBillete(billete.id),
      valor: parseFloat(billete.nombre),
      subtotal: this.obtenerCantidadBillete(billete.id) * parseFloat(billete.nombre)
    }));

    return {
      monedas: datosMonedas,
      billetes: datosBilletes,
      totalMonedas: this.totalMonedas,
      totalBilletes: this.totalBilletes,
      totalGeneral: this.totalGeneral
    };
  }
}
