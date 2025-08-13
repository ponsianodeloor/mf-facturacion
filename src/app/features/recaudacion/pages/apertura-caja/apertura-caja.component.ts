import { Component } from '@angular/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-apertura-caja',
  templateUrl: './apertura-caja.component.html',
  styleUrl: './apertura-caja.component.scss'
})
export class AperturaCajaComponent {

  cajas = [
    { id: 1, nombre: 'Caja 1' },
    { id: 2, nombre: 'Caja 2' }
  ];
  cajaSeleccionada: number | null = null;

  registros = [
    { tipoDinero: 'M', cantidad: 0, valor: 0, subtotal: 0, unidad: 'centavo' }
  ];

  get total() {
    return this.registros.reduce((sum, r) => sum + (r.subtotal || 0), 0);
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

  valoresPermitidos = [1, 5, 10, 25, 50];


  validarValor(index: number) {
    const r = this.registros[index];
    let valor = Number(r.valor);

    // Si es moneda, aproximar al valor permitido más cercano
    if (r.tipoDinero === 'M') {
      if (!this.valoresPermitidos.includes(valor)) {
        const cercano = this.valoresPermitidos.reduce((prev, curr) =>
          Math.abs(curr - valor) < Math.abs(prev - valor) ? curr : prev
        );

        // Forzar que el input muestre el valor aproximado
        setTimeout(() => {
          r.valor = cercano;
        });
      }
    }

    this.calcularSubtotal(index);
  }


  aproximarValor(index: number) {
    const r = this.registros[index];
    let valor = Number(r.valor);

    // Solo para monedas
    if (r.tipoDinero === 'M') {
      // Aproximar al valor permitido más cercano
      const cercano = this.valoresPermitidos.reduce((prev, curr) =>
        Math.abs(curr - valor) < Math.abs(prev - valor) ? curr : prev
      );
      r.valor = cercano;

      // Si el valor es diferente de 1, forzar unidad a centavo
      if (r.valor !== 1) {
        r.unidad = 'centavo';
      } else {
        // Si valor = 1, mantener la unidad que tenga el usuario o poner centavo por defecto
        if (!r.unidad) r.unidad = 'centavo';
      }
    }

    this.calcularSubtotal(index);
  }


}

