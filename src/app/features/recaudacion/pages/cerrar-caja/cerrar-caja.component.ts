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
  idCajaId: number;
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
  dataSourceCierre: any[] = [];
  sumaMovimientos: number;
  valoresPagados: any[] = [];
  totalApertura: number;
  // valor inicial de caja (saldo apertura)
  valorApertura: number = 0;

  // valor recaudado en caja
  valorRecaudado: number = 0;

  // total detalle denominación (sumatoria de subtotales)
  subtotal: number = 0;

  // flag para habilitar/deshabilitar botón
  puedeCerrarCaja: boolean = false;

  registros = [
    { tipoDinero: 1, cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' }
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

  validarCierreCaja() {
    const esperado = this.valorApertura + this.valorRecaudado;
    this.puedeCerrarCaja = (this.subtotal === esperado);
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

    this.recaudacionService.getCajaIdcaja(this.caja).subscribe({
      next: (dataCaja) => {
        console.log('DataCaja= ', dataCaja);


        this.idCajaId = dataCaja.data[0].id;
        console.log('this.idCajaId= ', this.idCajaId);
      }
    });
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

              this.cargarValoresPagados();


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
      idCaja: this.idCaja,
      idCajero: this.idPersona,
      idResponsableOperacion: this.idPersona,
      idNotaria: this.idNotaria,
      estadoCaja: this.cajaCerrada,
      tipoOperacion: this.cajaCerrada,
      saldo: this.totalApertura,
      estado: 'A',
      idPersonaCrea: Number(localStorage.getItem('idPersona') || 0),
      //ipCrea: '10.1.23.63',
      //equipoCrea: 'srv-caja-01'
    };

    this.recaudacionService.postCajaAperturaCierre(payloadApertura).subscribe({
      next: resp => {
        this.idOperacion = resp.id;
        Swal.fire({
          title: '¿Está seguro?',
          text: `Desea cerrar la caja seleccionada con valor ${this.total.toFixed(2)}?`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Sí, cerrar',
          cancelButtonText: 'No'
        }).then((result) => {
          if (result.isConfirmed) {
            const payload: DenominacionPayload = {
              todoONada: true,
              items: this.registros.map(registro => ({
                idCaja: this.idCaja,
                idCajero: this.idPersona,
                idResponsableOperacion: this.idPersona,
                idOperacion: resp.id,
                estadoOperacion: this.cajaAbierta,
                tipoOperacion: this.cajaAbierta,
                tipoDinero: 1,//registro.tipoDinero,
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
              next: respDenominacion => {
                console.log('Caja Denominacion', respDenominacion);
                // Actualizar estado de la caja
                this.recaudacionService.getActualizarEstadoCaja(Number(this.idCajaId), this.cajaCerrada.toString())
                  .subscribe(respActualizacion => {

                    this.recaudacionService.getCajaEstado(this.cajaAbierta, this.idCaja)
                      .subscribe(respCajas => {
                        if (respCajas && respCajas.data && respCajas.data.length > 0) {
                          const caja = respCajas.data[0]; // primera caja encontrada

                          console.log('Caja encontrada = ', caja);

                          this.recaudacionService.updateAperturaCierreEstadoCaja(
                            caja.id,
                            caja.idCaja,
                            this.cajaCerrada
                          )
                            .subscribe(respActualizacion => {
                              console.log('respActualizacion = ', respActualizacion);
                            });
                        } else {
                          console.warn('No se encontraron cajas abiertas');
                        }
                      });




                  });

                // Mostrar mensaje de éxito y redirigir
                Swal.fire({
                  icon: 'success',
                  title: 'Caja cerrada correctamente',
                  showConfirmButton: false,
                  timer: 1500
                }).then(() => {
                  console.log('idOperacion', respDenominacion);
                  const datosCaja = {
                    total: this.totalApertura.toFixed(2),
                    caja: Number(this.idCaja ?? 0),
                    notaria: Number(this.idNotaria),
                    idOperacion: Number(this.idOperacion)
                  };

                  this.router.navigate(['/facturacion/recaudacion/aperturar-caja'], {
                    state: datosCaja

                    /*{
                      total: this.total.toFixed(2),
                      caja: Number(this.idcajaSeleccionada ?? 0),
                      notaria: Number(this.idNotaria),
                      idOperacion: respDenominacion.id
                    }*/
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

  calcularTotal(): number {
    return this.registros.reduce((acc, registro) => acc + (registro.subtotal || 0), 0);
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

    this.calcularSubtotal(index);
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

  cargarValoresPagados() {
    console.log('Valores = ', {
      idOPercaion: this.idOperacion,
      idCaja: this.caja
    });

    this.recaudacionService.getSumaValoresPagados(this.caja, this.idOperacion).subscribe({
      next: (respSuma: any) => {
        this.sumaMovimientos = respSuma;
        this.valoresPagados = [
          { campoA: this.idOperacion, campoB: respSuma }
        ];
      },
      error: err => console.error('Error al obtener suma:', err)
    });
  }


}

