import { Component } from '@angular/core';
import Swal from 'sweetalert2';
import { CatalogoAuxiliarService } from '../../../../shared/services/catalogo-auxiliar.service';
import { DenominacionPayload } from '../../../../shared/interfaces/cajaDenominacionInterface';
import { CajaAperturaCierre } from '../../../../shared/interfaces/cajaAperturaCierre';
import { Router } from '@angular/router';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';
import { RecaudacionService } from '../../../../shared/services/recaudacion.service';

@Component({
  selector: 'app-cerrar-caja',
  templateUrl: './cerrar-caja.component.html',
  styleUrl: './cerrar-caja.component.scss',
})
export class CerrarCajaComponent {
  tipoOperacion: string = "Cerrar";
  idCaja: number;
  idPersona: string;
  idNotaria: number;
  cajaAbierta: number;
  cajaPausada: number;
  cajaCerrada: number;
  cajas = [];
  cajaSeleccionada: number | null = null;
  saldo = 0;
  idOperacion: number;
  caja!: number;
  notaria!: number;
  estadoCaja: number;
  fechaCrea: Date;
  dataSource: any[] = [];

  registros = [
    { tipoDinero: 'M', cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' }
  ];

  constructor(
    private recaudacionService: RecaudacionService,
    private catalogoAuxiliarService: CatalogoAuxiliarService,
    private router: Router,



  ) {

  }

  get total() {
    return this.registros.reduce((sum, r) => sum + (r.subtotal || 0), 0);
  }


  ngOnInit(): void {
    const state = history.state as {
      total?: string;
      caja?: number;
      notaria?: number;
      idOperacion?: number;
    };


    if (state) {
      this.saldo = state.total ? Number(state.total) : 0;
      this.caja = state.caja ?? 0;
      this.notaria = state.notaria ?? 0;
      this.idOperacion = state.idOperacion ?? 0;
    }

    /*console.log('llego', {
      recibidoDesdeApertura: true,
      total: this.saldo,
      idCaja: this.caja,
      cajaSeleccionada: this.caja,
      idNotaria: this.notaria,
      idOperacion: this.idOperacion
    });*/

    console.log(this.caja);

    this.idPersona = localStorage.getItem("idPersona");
    const usuarioData = localStorage.getItem("userSelected");

    if (usuarioData) {
      const usuario = JSON.parse(usuarioData);
      this.idNotaria = Number(usuario.idNotaria);
    } else {
      console.warn("No se encontró el usuario en localStorage");
    }

    this.catalogoAuxiliarService.getCatalogoAuxiliar('ESTADO_CAJA').subscribe({
      next: (data) => {
        this.cajaAbierta = data.find((x: any) => x.nemonico === 'CAJA_ABIERTA')?.id || 0;
        this.cajaPausada = data.find((x: any) => x.nemonico === 'CAJA_PAUSADA')?.id || 0;
        this.cajaCerrada = data.find((x: any) => x.nemonico === 'CAJA_CERRADA')?.id || 0;

        this.recaudacionService.getOperacionId(this.caja, this.idOperacion, this.cajaAbierta).subscribe({
          next: (resp: any) => {
            // El backend devuelve { total, page, pageSize, data: [] }
            const operacion = resp?.data?.[0]; // saco el primer objeto de data

            if (operacion) {
              // Asignas a tus variables
              this.idOperacion = operacion.id;
              this.idCaja = operacion.idCaja;
              this.idNotaria = operacion.idNotaria;
              this.saldo = operacion.saldo;
              this.estadoCaja = operacion.estadoCaja;
              this.fechaCrea = operacion.fechaCrea;
              this.dataSource = [
                { idOperacion: this.idOperacion, saldo: this.saldo }
              ];
            } else {
              console.warn('No se encontraron datos en la respuesta');
            }
          },
          error: (err) => {
            console.error('Error al obtener operación:', err);
          }
        });
      }
    });
    console.log('this.cajaAbierta= ', this.cajaAbierta);




  }

  onCajaChange() {
    this.registros = [{ tipoDinero: 'M', cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' }];
  }

  calcularSubtotal(index: number) {
    const r = this.registros[index];

    let valor = Number(r.valor) || 0;
    const cantidad = Number(r.cantidad) || 0;

    // Si es moneda, valor = 1 y unidad = centavo, convertir a dólares
    if (r.tipoDinero === 'M' && r.unidad === 'centavo') {
      valor = valor / 100;
    }


    r.subtotal = cantidad * valor;
  }


  agregarFila() {
    this.registros.push({ tipoDinero: 'M', cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' });
  }

  eliminarFila(index: number) {
    this.registros.splice(index, 1);
  }

  grabar() {
    console.log('Grabando registros:', this.registros, 'Total:', this.total);
  }

  cancelar() {
    this.registros = [{ tipoDinero: 'M', cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' }];
    this.cajaSeleccionada = null;
  }

  crearCaja() {
    Swal.fire({
      title: '¿Está seguro que desea crear una nueva caja?',
      text: '¿Caja?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        console.log('Caja creada');
        // Aquí agregar la lógica real para crear la caja
        Swal.fire('Correcto', 'La caja ha sido creada correctamente', 'success');
      }
    });
  }

  validarCantidad(i: number) {
    let valor = this.registros[i].cantidad;

    if (!valor) {
      this.registros[i].cantidad = null;
      return;
    }

    valor = Math.floor(Number(valor));
    if (valor < 1) valor = 1;
    if (valor > 1000) valor = 1000;

    this.registros[i].cantidad = valor;

    this.calcularSubtotal(i);
  }

  valoresPermitidosMoneda = [1, 5, 10, 25, 50];
  valoresPermitidosBillete = [1, 2, 5, 10, 20, 50, 100];

  aproximarValor(index: number) {
    const r = this.registros[index];
    let valor = Number(r.valor);

    if (r.tipoDinero === 'M') {
      // Aproximar al valor permitido de monedas
      const cercano = this.valoresPermitidosMoneda.reduce((prev, curr) =>
        Math.abs(curr - valor) < Math.abs(prev - valor) ? curr : prev
      );
      r.valor = cercano;

      // Si el valor es diferente de 1, forzar unidad a centavo
      if (r.valor !== 1) {
        r.unidad = 'centavo';
      } else {
        if (!r.unidad) r.unidad = 'centavo'; // por defecto
      }
    } else if (r.tipoDinero === 'B') {
      // Aproximar al valor permitido de billetes
      const cercano = this.valoresPermitidosBillete.reduce((prev, curr) =>
        Math.abs(curr - valor) < Math.abs(prev - valor) ? curr : prev
      );
      r.valor = cercano;

      // Todos los billetes no tienen unidad, opcional: podrías limpiar la unidad
      r.unidad = null;
    }

    this.calcularSubtotal(index);
  }



}

