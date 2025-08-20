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
  valorApertura: number;
  valorRecaudado: number;
  servaciones: string = '';

  // Total esperado (apertura + recaudado)
  totalEsperado: number = 0;

  // Diferencia entre total ingresado y total esperado
  diferencia: number = 0;

  // Flag para habilitar cierre
  puedeCerrarCaja: boolean = true;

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


  ngOnInit(): void {

    const state = history.state as {
      total?: string;
      caja?: number;
      notaria?: number;
      idOperacion?: number;
    };

    if (!state || !state.total || !state.caja || !state.notaria || !state.idOperacion) {
      this.router.navigate(['/facturacion/recaudacion/aperturar-caja']);
    }


    if (state) {
      this.saldo = state.total ? Number(state.total) : 0;
      this.caja = state.caja ?? 0;
      this.notaria = state.notaria ?? 0;
      this.idOperacion = state.idOperacion ?? 0;
    }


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
        this.idCajaId = dataCaja.data[0].id;

      }
    });
    this.catalogoAuxiliarService.getCatalogoAuxiliar('ESTADO_CAJA').subscribe({
      next: (data) => {
        this.cajaAbierta = data.find((x: any) => x.nemonico === 'CAJA_ABIERTA')?.id || 0;
        this.cajaPausada = data.find((x: any) => x.nemonico === 'CAJA_PAUSADA')?.id || 0;
        this.cajaCerrada = data.find((x: any) => x.nemonico === 'CAJA_CERRADA')?.id || 0;

        this.recaudacionService.getOperacionId(this.caja, this.idOperacion, this.cajaAbierta).subscribe({
          next: (resp: any) => {

            const operacion = resp?.data?.[0];

            if (operacion) {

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
  }

  onCajaChange() {
    this.registros = [{ tipoDinero: 1, cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' }];
    this.validarCierreCaja();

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
    this.validarCierreCaja();
  }





  agregarFila() {
    this.registros.push({ tipoDinero: 1, cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' });
    this.validarCierreCaja();

  }

  eliminarFila(index: number) {
    this.registros.splice(index, 1);
    this.validarCierreCaja();
  }

  grabar() {
    this.validarCierreCaja();
    this.totalApertura = this.calcularTotal();
    const tieneDinero = this.registros.some(registro => registro.cantidad > 0 && registro.valor >= 0.01);

    if (!tieneDinero) {
      Swal.fire({
        icon: 'warning',
        title: 'No se puede cerrar la caja',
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

            this.recaudacionService.putDenominacion(payload).subscribe({
              next: respDenominacion => {

                this.recaudacionService.getActualizarEstadoCaja(Number(this.idCajaId), this.cajaCerrada.toString())
                  .subscribe(respActualizacion => {

                    this.recaudacionService.getCajaEstado(this.cajaAbierta, this.idCaja)
                      .subscribe(respCajas => {
                        if (respCajas && respCajas.data && respCajas.data.length > 0) {
                          const caja = respCajas.data[0]; // primera caja encontrada

                          this.recaudacionService.updateAperturaCierreEstadoCaja(
                            caja.id,
                            caja.idCaja,
                            this.cajaCerrada
                          )
                            .subscribe(respActualizacion => {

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

                  // Generar datos para impresión
                  const tablaValorInicial = this.registros.map(r => `
    <tr>
      <td>${r.valor.toFixed(2)}</td>
      <td>${r.cantidad}</td>
      <td>${(r.valor * r.cantidad).toFixed(2)}</td>
      <td>_________________</td> <!-- espacio para firma -->
    </tr>
  `).join('');

                  const tablaValorCuadrado = this.registros.map(r => `
    <tr>
      <td>${r.valor.toFixed(2)}</td>
      <td>${r.cantidad}</td>
      <td>${(r.valor * r.cantidad).toFixed(2)}</td>
      <td>_________________</td> <!-- espacio para firma -->
    </tr>
  `).join('');

                  const htmlParaImprimir = `
    <html>
      <head>
        <title>Reporte Caja</title>
        <style>
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #000; padding: 5px; text-align: center; }
          h2 { text-align: center; }
          .firma { height: 50px; }
        </style>
      </head>
      <body>
        <h2>Recaudación - Valor Inicial de Caja</h2>
        <table>
          <thead>
            <tr>
              <th>Valor</th>
              <th>Cantidad</th>
              <th>Total</th>
              <th>Firma</th>
            </tr>
          </thead>
          <tbody>
            ${tablaValorInicial}
          </tbody>
        </table>

        <h2>Recaudación - Valor Cuadrado de Caja</h2>
        <table>
          <thead>
            <tr>
              <th>Valor</th>
              <th>Cantidad</th>
              <th>Total</th>
              <th>Firma</th>
            </tr>
          </thead>
          <tbody>
            ${tablaValorCuadrado}
          </tbody>
        </table>

      </body>
    </html>
  `;

                  const ventanaImpresion = window.open('', '', 'width=800,height=600');
                  if (ventanaImpresion) {
                    ventanaImpresion.document.write(htmlParaImprimir);
                    ventanaImpresion.document.close();
                    ventanaImpresion.focus();
                    ventanaImpresion.print();
                    ventanaImpresion.close();
                  }

                  // Redirigir después de la impresión
                  const datosCaja = {
                    total: this.totalApertura.toFixed(2),
                    caja: Number(this.idCaja ?? 0),
                    notaria: Number(this.idNotaria),
                    idOperacion: Number(this.idOperacion)
                  };

                  this.router.navigate(['/facturacion/recaudacion/aperturar-caja'], {
                    state: datosCaja
                  });

                });

              },
              error: err => console.error('Error al insertar registros', err)
            });

          } else {

          }
        });

      },
      error: err => console.error('Error al abrir/cerrar caja', err)
    });

  }

  calcularTotal(): number {
    this.validarCierreCaja();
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
    this.validarCierreCaja();
  }

  valoresPermitidosMoneda = [1, 5, 10, 25, 50];
  valoresPermitidosBillete = [1, 2, 5, 10, 20, 50, 100];

  aproximarValor(index: number) {
    const r = this.registros[index];
    let valor = Number(r.valor);

    if (r.tipoDinero === 1) {
      const cercano = this.valoresPermitidosMoneda.reduce((prev, curr) =>
        Math.abs(curr - valor) < Math.abs(prev - valor) ? curr : prev
      );
      r.valor = cercano;
      if (r.valor !== 1) {
        r.unidad = 'centavo';
      } else {
        if (!r.unidad) r.unidad = 'centavo';
      }
    } else if (r.tipoDinero === 2) {
      const cercano = this.valoresPermitidosBillete.reduce((prev, curr) =>
        Math.abs(curr - valor) < Math.abs(prev - valor) ? curr : prev
      );
      r.valor = cercano;
      r.unidad = null;
    }

    this.calcularSubtotal(index);
    this.validarCierreCaja();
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
    this.validarCierreCaja();
  }

  cargarValoresPagados() {
    this.recaudacionService.getSumaValoresPagados(this.caja, this.idOperacion).subscribe({
      next: (respSuma: any) => {
        if (respSuma.message != '') {
          this.sumaMovimientos = 0.00
        }

        this.sumaMovimientos = respSuma || 0.00;

        this.valoresPagados = [
          { campoA: this.idOperacion, campoB: this.sumaMovimientos }
        ];
        this.validarCierreCaja();
      },
      error: err => {
        this.sumaMovimientos = 0.00;
        this.valoresPagados = [
          { campoA: this.idOperacion, campoB: 0.00 }
        ];

      }

    });
    this.validarCierreCaja();
  }

  validarCierreCaja() {
    if (isNaN(this.sumaMovimientos)) {
      this.sumaMovimientos = 0;
    }
    this.totalEsperado = this.saldo + this.sumaMovimientos;

    this.diferencia = this.totalEsperado - this.total;

    if (this.diferencia === 0) {
      this.puedeCerrarCaja = false;
    }

  }

}

