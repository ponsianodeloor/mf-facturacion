import { Component } from '@angular/core';
import Swal from 'sweetalert2';
import { RecaudacionService } from '../../../../shared/services/recaudacion.service';
import { CatalogoAuxiliarService } from '../../../../shared/services/catalogo-auxiliar.service';
import { DenominacionPayload } from '../../../../shared/interfaces/cajaDenominacionInterface';
import { CajaAperturaCierre } from '../../../../shared/interfaces/cajaAperturaCierre';

@Component({
  selector: 'app-apertura-caja',
  templateUrl: './apertura-caja.component.html',
  styleUrl: './apertura-caja.component.scss'
})
export class AperturaCajaComponent {
  tipoOperacion: string = "Abrir";
  totalApertura: number;
  idPersona: string;
  idNotaria: string;
  cajaAbierta: number;
  cajaPausada: number;
  cajaCerrada: number;

  cajas = [];

  cajaSeleccionada: number | null = null;

  constructor(
    private recaudacionService: RecaudacionService,
    private catalogoAuxiliarService: CatalogoAuxiliarService,


  ) {

  }

  ngOnInit(): void {
    this.idPersona = localStorage.getItem("idPersona");
    this.idNotaria = localStorage.getItem("idNotaria");

    this.catalogoAuxiliarService.getCatalogoAuxiliar('ESTADO_CAJA').subscribe({
      next: (data) => {
        console.log('Data= ', data);

        this.cajaAbierta = data.find((x: any) => x.nemonico === 'CAJA_ABIERTA')?.id || 0;
        this.cajaPausada = data.find((x: any) => x.nemonico === 'CAJA_PAUSADA')?.id || 0;
        this.cajaCerrada = data.find((x: any) => x.nemonico === 'CAJA_CERRADA')?.id || 0;
        console.log('Caja Cerrada= ', this.cajaCerrada);

        this.recaudacionService.getCajasParametros(Number(this.idNotaria), this.cajaCerrada).subscribe({
          next: (data) => {
            this.cajas = data.data;
            console.log('Cajas recibidas Parametros:', data);

          },
          error: (err) => {
            console.error('Error al obtener cajas:', err);
          }
        });

      },
      error: (err) => {
        console.error('Error al obtener cajas:', err);
      }
    });

   





  }

  registros = [
    { tipoDinero: 1, cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' }
  ];

  get total() {
    return this.registros.reduce((sum, r) => sum + (r.subtotal || 0), 0);
  }

  onCajaChange() {
    this.registros = [{ tipoDinero: 1, cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' }];
  }

  calcularSubtotal(index: number) {
    const r = this.registros[index];

    let valor = Number(r.valor) || 0;
    const cantidad = Number(r.cantidad) || 0;

    // Si es moneda, valor = 1 y unidad = centavo, convertir a dólares
    if (r.tipoDinero === 1 && r.unidad === 'centavo') {
      valor = valor / 100;
    }


    r.subtotal = cantidad * valor;
  }


  agregarFila() {
    this.registros.push({ tipoDinero: 1, cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' });
  }

  eliminarFila(index: number) {
    this.registros.splice(index, 1);
  }

  onTipoDineroChange(registro: any, index: number) {
    // Ajustar unidad según tipoDinero
    if (registro.tipoDinero === 1) {
      registro.unidad = 'centavo';
    } else if (registro.tipoDinero === 2) {
      registro.unidad = 'dolar';
    }

    // Recalcular subtotal si lo necesitas
    this.calcularSubtotal(index);
  }

  grabar() {
    this.totalApertura = this.calcularTotal();

    const payloadApertura: CajaAperturaCierre = {
      idCaja: this.cajaSeleccionada,
      idCajero: this.idPersona,
      idResponsableOperacion: this.idPersona,
      estadoOperacion: 1,
      tipoOperacion: 1,
      saldo: this.totalApertura,
      estado: 'A',
      idPersonaCrea: Number(localStorage.getItem('idPersona') || 0),
      ipCrea: '10.1.23.63',
      equipoCrea: 'srv-caja-01'
    };


    this.recaudacionService.postCajaAperturaCierre(payloadApertura).subscribe({
      next: resp => {
        console.log('Caja abierta/cerrada correctamente', resp);

        console.log('Grabando registros:', this.registros, 'Total:', this.total);

        const payload: DenominacionPayload = {
          todoONada: true,
          items: this.registros.map(registro => ({
            idCaja: this.cajaSeleccionada,
            idCajero: this.idPersona,
            idResponsableOperacion: this.idPersona,
            idOperacion: resp.id,
            estadoOperacion: 1,
            tipoOperacion: 1,
            tipoDinero: registro.tipoDinero,
            denominacion: registro.valor,
            cantidad: registro.cantidad,
            total: registro.cantidad * registro.valor,
            estado: 'A',
            idPersonaCrea: Number(localStorage.getItem('idPersona') || 0),
            ipCrea: '192.168.1.1',
            equipoCrea: 'PC-JAIME'
          }))
        };

        console.log('payload', payload);

        this.recaudacionService.putDenominacion(payload).subscribe({
          next: resp => {
            this.recaudacionService.getActualizarEstadoCaja(this.cajaSeleccionada, this.cajaAbierta.toString()).subscribe(resp => {
              console.log('Caja actualizada', resp);
            });
            console.log('Registros insertados correctamente', resp); // ← sin coma
          },
          error: err => console.error('Error al insertar registros', err)
        });
      },
      error: err => console.error('Error al abrir/cerrar caja', err)
    });

  }

  cancelar() {
    this.registros = [{ tipoDinero: 1, cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' }];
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

    if (r.tipoDinero === 1) {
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
    } else if (r.tipoDinero === 2) {
      // Aproximar al valor permitido de billetes
      const cercano = this.valoresPermitidosBillete.reduce((prev, curr) =>
        Math.abs(curr - valor) < Math.abs(prev - valor) ? curr : prev
      );
      r.valor = cercano;

      // Todos los billetes no tienen unidad, opcional: podrías limpiar la unidad
      r.unidad = null;
    }

    // Ajustar la unidad automáticamente según tipoDinero
    this.onTipoDineroChange(r, index);

    // Recalcular subtotal
    this.calcularSubtotal(index);

  }

  calcularTotal(): number {
    return this.registros.reduce((acc, registro) => acc + (registro.subtotal || 0), 0);
  }

}

