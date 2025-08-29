import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import { Caja } from '../../../administrar-caja/api/caja';
import { RecaudacionService } from '../../../../shared/services/recaudacion.service';
import { ToastrService } from 'ngx-toastr';
import { CatalogoAuxiliarService } from '../../../../shared/services/catalogo-auxiliar.service';
import { environment } from '../../../../../environments/environment';
import {CabeceraCajaDenominacion, CajaDenominacion} from "../../interfaces/caja-denominacion";
import {AuxCatalogByFatherMnemonic} from "../../../../shared/interfaces/aux-catalog-by-father-mnemonic";
import {GestionNotariasService} from "../../../../shared/services/gestion-notarias.service";
import {AuxCatalogByMnemonic} from "../../../../shared/interfaces/aux-catalog-by-mnemonic";
import {UserSelected} from "../../../../shared/interfaces/user-selected";
import {CajaDenominacion as CajaDenominacionShared} from "../../../../shared/interfaces/caja-denominacion";
import {PesnotService} from "../../../../shared/services/pesnot.service";

@Component({
  selector: 'app-apertura-caja',
  templateUrl: './apertura-caja.component.html',
  styleUrl: './apertura-caja.component.scss'
})
export class AperturaCajaComponent implements OnInit {

  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Recaudaciones', active: true }
  ];

  cajas: Caja[] = [];

  idNotaria = 0;
  idCajero = 0;

  userSelected: UserSelected = {
    idPersona: 0,
    nombres: '',
    apellidos: '',
    correoElectronico: '',
    idCargo: 0,
    cargo: '',
    idDependencia: 0,
    nombreDependencia: '',
    idPuesto: 0,
    idPuestoFuncionario: 0,
    nombrePuesto: '',
    esPrincipal: false,
    idAcronimoNotaria: '',
    idNotaria: 0
  };

  estadoApertura = 0;

  cabeceraCajaDenominacion: CabeceraCajaDenominacion = {
    idCajaAperturaCierre: 0,
    idCajero: 0,
    idResponsable: 0,
    idCatalogoEstadoCaja: 0
  }

  nemonicoEstadoCaja: AuxCatalogByMnemonic = {
    id: 0,
    nemonico: '',
    nombre: '',
    orden: 0,
    descripcion: ''
  }

  monedas: any[] = [];
  billetes: any[] = [];
  monedasCajaDenominacion: CajaDenominacion[] = [];
  billetesCajaDenominacion: CajaDenominacion[] = [];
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
    private catalogoAuxiliarService: CatalogoAuxiliarService,
    private gestionNotariasService: GestionNotariasService,
    private pesnotService: PesnotService,
    private recaudacionService: RecaudacionService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.getUserSelectedFromLocalStorage();
    this.obtenerIdNotaria();
    this.obtenerIdCajero();
    this.validacionCajaAbiertaNotariaPersona();
    this.cargarCatalogoDeMonedaBillete();
    this.cargarCatalogoDeEstadoCajaApertura();
    this.cargarPorNemonico(environment.NEMONICO_ESTADO_CAJA_ABIERTA);
    this.cargarCajas();
  }

  //Obtiene el usuario seleccionado del localStorage
  getUserSelectedFromLocalStorage() {
    const userSelected = localStorage.getItem('userSelected');
    if (userSelected) {
      this.userSelected = JSON.parse(userSelected);
      this.cabeceraCajaDenominacion.idCajero = this.userSelected.idPersona;
      this.cabeceraCajaDenominacion.idResponsable = this.userSelected.idPersona;
    }else{
      this.toastr.error('No se ha seleccionado un usuario', 'Error', { timeOut: 3000 });
    }
  }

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

  cargarPorNemonico(nemonico: string): void {
    this.gestionNotariasService.getByMnemonic(nemonico).subscribe({
      next: (data) => {
        this.nemonicoEstadoCaja = data;
        this.cabeceraCajaDenominacion.idCatalogoEstadoCaja = this.nemonicoEstadoCaja.id;
      },
      error: (error) => {
        this.toastr.error('Error al cargar los catálogos auxiliares para nemonicoEstadoCaja', 'Error');
      }
    });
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

  getMonedasDetalle(): CajaDenominacion[] {
    return this.monedas
      .filter(moneda => this.obtenerCantidadMoneda(moneda.id) > 0)
      .map(moneda => {
        const cantidad = this.obtenerCantidadMoneda(moneda.id);
        const valor = parseFloat(moneda.nombre);
        const subtotal = cantidad * valor;
        return {
          idCatalogoDenominacion: moneda.id,
          cantidad,
          valor,
          subtotal
        };
      });
  }

  getBilletesDetalle(): CajaDenominacion[] {
    return this.billetes
      .filter(billete => this.obtenerCantidadBillete(billete.id) > 0)
      .map(billete => {
        const cantidad = this.obtenerCantidadBillete(billete.id);
        const valor = parseFloat(billete.nombre);
        const subtotal = cantidad * valor;
        return {
          idCatalogoDenominacion: billete.id,
          cantidad,
          valor,
          subtotal
        };
      });
  }

  postBulkCreateOrUpdatecCajaDenominacion(cajaDenominacion: CajaDenominacionShared[]): void {
    this.pesnotService.postBulkCreateOrUpdate(cajaDenominacion).subscribe({
      next: (value) => {
        console.log('Denominaciones guardadas correctamente', value);
      },
      error: (err) => {
        console.error('Error al guardar las denominaciones:', err);
        this.toastr.error('Error al guardar las denominaciones', 'Error');
      }
    });
  }

  abrirCaja(): void {
    if (this.cajaSeleccionada) {
      const datosAperturaCaja = {
        idCaja: this.cajaSeleccionada,
        idCajero: this.idCajero,
        idNotaria: this.idNotaria,
        estadoCaja: this.estadoApertura,
        saldoAbre: this.totalGeneral,
      };
      if(datosAperturaCaja.saldoAbre === 0) {
        this.toastr.warning('No puede abrir una caja en $0.00')
      }else {
        this.monedasCajaDenominacion = this.getMonedasDetalle();
        this.billetesCajaDenominacion = this.getBilletesDetalle();

        this.recaudacionService.aperturarCaja(datosAperturaCaja).subscribe({
          next: (aperturaCaja) => {

            this.cabeceraCajaDenominacion.idCajaAperturaCierre = aperturaCaja.data.id;

            const monedasConCabecera: CajaDenominacionShared[] = this.unirCabeceraConDenominaciones(
              this.cabeceraCajaDenominacion,
              this.monedasCajaDenominacion
            );

            const billetesConCabecera: CajaDenominacionShared[] = this.unirCabeceraConDenominaciones(
              this.cabeceraCajaDenominacion,
              this.billetesCajaDenominacion
            );

            console.log(monedasConCabecera);
            console.log(billetesConCabecera);

            // Guardar las denominaciones de monedas
            this.postBulkCreateOrUpdatecCajaDenominacion(monedasConCabecera);
            // Guardar las denominaciones de billetes
            this.postBulkCreateOrUpdatecCajaDenominacion(billetesConCabecera);


            this.toastr.success('Caja abierta correctamente');
            //this.router.navigate(['/facturacion/recaudacion']);
          },
          error: (err) => {
            this.toastr.error('Error al abrir la caja', 'Error');
          }
        });
      }
    }
  }

  //UTILS
  private unirCabeceraConDenominaciones(
    cabecera: CabeceraCajaDenominacion,
    denominaciones: CajaDenominacion[]
  ): any[] {
    return denominaciones.map(denominacion => ({
      ...cabecera,
      ...denominacion
    }));
  }

}
