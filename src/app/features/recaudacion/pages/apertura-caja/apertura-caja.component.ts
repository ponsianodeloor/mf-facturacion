import { Component } from '@angular/core';
import Swal from 'sweetalert2';
import { RecaudacionService } from '../../../../shared/services/recaudacion.service';
import { CatalogoAuxiliarService } from '../../../../shared/services/catalogo-auxiliar.service';
import { DenominacionPayload } from '../../../../shared/interfaces/cajaDenominacionInterface';
import { CajaAperturaCierre } from '../../../../shared/interfaces/cajaAperturaCierre';
import { Router } from '@angular/router';
import { BreadcrumbItem } from '../../../../shared/components/breadcrums/breadcrumbItem.model';

@Component({
  selector: 'app-apertura-caja',
  templateUrl: './apertura-caja.component.html',
  styleUrl: './apertura-caja.component.scss'
})
export class AperturaCajaComponent {
  tipoOperacion: string = "Abrir";
  totalApertura: number;
  saldo: number;
  idPersona: string;
  idNotaria: number;
  cajaAbierta: number;
  cajaPausada: number;
  cajaCerrada: number;
  idOperacion: number;
  tieneCajaAbierta: boolean = false;
  cajaSeleccionada: any;
  idCajaSeleccionada: number = 0;
  idSeleccionada: number = 0;

  cajas = [];

  //cajaSeleccionada: number | null = null;

  constructor(
    private recaudacionService: RecaudacionService,
    private catalogoAuxiliarService: CatalogoAuxiliarService,
    private router: Router,



  ) {

  }

  itemBreadCrum: BreadcrumbItem[] = [
    { name: 'Home', active: false },
    { name: 'Recaudaciones', active: true }
  ];

  ngOnInit(): void {
    this.tieneCajaAbierta = false;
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
        console.log('this.cajaAbierta= ', this.cajaAbierta);

        //--*********************---------------//
        this.recaudacionService.getCajasApertura(Number(this.idNotaria), this.cajaAbierta, this.idPersona).subscribe({
          next: (data) => {
            const num = data.data.length;
            //console.log('Numero= ', num);

            if (num > 0) {
              //console.log('Data= ', data.data[0].id);
              this.cajaSeleccionada = data.data[0].idCaja;
              console.log('this.cajaSeleccionada= ', this.cajaSeleccionada);

              this.tieneCajaAbierta = true;
              Swal.fire({
                icon: 'warning',
                title: 'Tiene una caja abierta',
                confirmButtonText: 'Aceptar'
              });
              const datosCaja = {
                total: data.data[0].saldo.toFixed(2),
                caja: Number(this.cajaSeleccionada ?? 0),
                notaria: Number(this.idNotaria),
                idOperacion: Number(data.data[0].id)
              };
              //console.log('Voy a enviar a recaudacion:', datosCaja);
              this.router.navigate(['/facturacion/recaudacion'], {
                state: datosCaja

              });


              return;
            }
            else {
              if (!this.tieneCajaAbierta) {
                this.recaudacionService.getCajasParametros(Number(this.idNotaria), this.cajaCerrada, this.idPersona).subscribe({
                  next: (data) => {
                    const num = data.data.length;
                    if (num === 0) {
                      Swal.fire({
                        icon: 'warning',
                        title: 'No hay cajas disponibles',
                        text: 'Todas las cajas están abiertas.',
                        confirmButtonText: 'Aceptar'
                      });
                      return;
                    }
                    else {
                      this.cajas = data.data;
                    }
                  },
                  error: (err) => {
                    console.error('Error al obtener cajas:', err);
                  }
                });

              }
            }

          },
          error: (err) => {
            console.error('Error al obtener cajas:', err);
          }
        });

        console.log('this.tieneCajaAbierta= ', this.tieneCajaAbierta);

        //--*********************---------------//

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

    if (this.cajaSeleccionada) {
      // Guardas los valores en variables separadas
      this.idCajaSeleccionada = this.cajaSeleccionada.idCaja;
      this.idSeleccionada = Number(this.cajaSeleccionada.id);

      console.log('idCaja:', this.idCajaSeleccionada);
      console.log('id:', this.idSeleccionada);
    }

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
    const tieneDinero = this.registros.some(registro => registro.cantidad > 0 && registro.valor >= 0.01);

    if (!tieneDinero) {
      Swal.fire({
        icon: 'warning',
        title: 'No se puede abrir la caja',
        text: 'Debe ingresar al menos una denominación.',
        confirmButtonText: 'Aceptar'
      });
      return;
    }

    const payloadApertura: CajaAperturaCierre = {
      idCaja: this.cajaSeleccionada,
      idCajero: this.idPersona,
      idResponsableOperacion: this.idPersona,
      idNotaria: this.idNotaria,
      estadoCaja: this.cajaAbierta,
      tipoOperacion: this.cajaAbierta,
      saldo: this.totalApertura,
      estado: 'A',
      idPersonaCrea: Number(localStorage.getItem('idPersona') || 0),
      //ipCrea: '10.1.23.63',
      //equipoCrea: 'srv-caja-01'
    };

    this.recaudacionService.postCajaAperturaCierre(payloadApertura).subscribe({
      next: resp => {
        Swal.fire({
          title: '¿Está seguro?',
          text: `Desea abrir la caja seleccionada con valor ${this.total.toFixed(2)}?`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Sí, abrir',
          cancelButtonText: 'No'
        }).then((result) => {
          if (result.isConfirmed) {
            const payload: DenominacionPayload = {
              todoONada: true,
              items: this.registros.map(registro => ({
                idCaja: this.cajaSeleccionada,
                idCajero: this.idPersona,
                idResponsableOperacion: this.idPersona,
                idOperacion: resp.id,
                estadoOperacion: this.cajaAbierta,
                tipoOperacion: this.cajaAbierta,
                tipoDinero: registro.tipoDinero,
                denominacion: registro.valor,
                cantidad: registro.cantidad,
                total: registro.cantidad * registro.valor,
                estado: 'A',
                idPersonaCrea: Number(localStorage.getItem('idPersona') || 0),
                //ipCrea: '192.168.1.1',
                //equipoCrea: 'PC'
              }))
            };

            console.log('payload', payload);

            // Grabar denominaciones
            this.recaudacionService.putDenominacion(payload).subscribe({
              next: resp => {
                // Actualizar estado de la caja
                this.recaudacionService.getActualizarEstadoCaja(this.idSeleccionada, this.cajaAbierta.toString())
                  .subscribe(resp => {
                    console.log('Caja actualizada', resp);
                  });

                // Mostrar mensaje de éxito y redirigir
                Swal.fire({
                  icon: 'success',
                  title: 'Caja abierta correctamente',
                  showConfirmButton: false,
                  timer: 1500
                }).then(() => {
                  this.router.navigate(['/facturacion/recaudacion'], {
                    state: {
                      total: this.total.toFixed(2),
                      caja: Number(this.cajaSeleccionada ?? 0),
                      notaria: Number(this.idNotaria),
                      idOperacion: this.idOperacion
                    }
                  });
                });

              },
              error: err => console.error('Error al insertar registros', err)
            });

          } else {
            console.log('El usuario canceló la apertura de la caja');
          }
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

