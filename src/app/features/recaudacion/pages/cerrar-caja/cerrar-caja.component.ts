import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';
import { RecaudacionService } from '../../../../shared/services/recaudacion.service';
import { CatalogoAuxiliarService } from '../../../../shared/services/catalogo-auxiliar.service';
import { Router } from '@angular/router';


@Component({
  selector: 'app-cerrar-caja',
  templateUrl: './cerrar-caja.component.html',
  styleUrl: './cerrar-caja.component.scss',
})
export class CerrarCajaComponent implements OnInit {
  tipoOperacion: string = "Cerrar";
  totalApertura: number;
  idPersona: string;
  idNotaria: string;
  cajaAbierta: number;
  cajaPausada: number;
  cajaCerrada: number;

  valoresPermitidosMoneda = [1, 5, 10, 25, 50];
  valoresPermitidosBillete = [1, 2, 5, 10, 20, 50, 100];

  cajas = [];
  cajaSeleccionada: number | null = null;

  registroInicial: any[] = [];
  registrosCobros: any[] = [];
  displayedColumns: string[] = ['caja', 'idOperacion', 'total'];


  registros = [
    { tipoDinero: 'M', cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' }
  ];

  constructor(
    private recaudacionService: RecaudacionService,
    private catalogoAuxiliarService: CatalogoAuxiliarService,
    private router: Router,
  ) {
    this.registroInicial = [
      { idCaja: 301, idOperacion: 1001, valor: 200.50 },

    ];

    this.registrosCobros = [
      { idCaja: 301, idOperacion: 1001, valor: 200.50 },

    ];
  }

  get total() {
    let sumaSubtotales = this.registros.reduce((sum, r) => sum + (r.subtotal || 0), 0);
    let sumaValores = this.registros.reduce((sum, r) => sum + (r.valor || 0), 0);
    let sumaCantidades = this.registros.reduce((sum, r) => sum + (r.cantidad || 0), 0);


    let totalFinal = sumaSubtotales + sumaValores + sumaCantidades;

    return totalFinal;
  }


  totalValor(): number {
    return this.registroInicial.reduce((sum, r) => sum + r.valor, 0);
  }

  ngOnInit(): void {
    this.idPersona = localStorage.getItem("idPersona");
    const usuarioData = localStorage.getItem("userSelected");
    if (usuarioData) {
      const usuario = JSON.parse(usuarioData);
      this.idNotaria = usuario.idNotaria;
    } else {
      console.warn("No se encontró el usuario en localStorage");
    }
    console.log('this.idPersona= ', this.idPersona);
    console.log('this.idNotaria= ', this.idNotaria);

    this.catalogoAuxiliarService.getCatalogoAuxiliar('ESTADO_CAJA').subscribe({
      next: (data) => {
        this.cajaAbierta = data.find((x: any) => x.nemonico === 'CAJA_ABIERTA')?.id || 0;
        this.cajaPausada = data.find((x: any) => x.nemonico === 'CAJA_PAUSADA')?.id || 0;
        this.cajaCerrada = data.find((x: any) => x.nemonico === 'CAJA_CERRADA')?.id || 0;
        console.log('this.cajaAbierta= ', this.cajaAbierta);

        this.recaudacionService.getCajasParametros(Number(this.idNotaria), this.cajaAbierta).subscribe({
          next: (data) => {
            const num = data.data.length;
            console.log('data= ', data);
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
              console.log('this.cajas= ', this.cajas);
            }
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

