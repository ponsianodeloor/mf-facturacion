import { Component } from '@angular/core';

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
  { tipoDinero: 'M', cantidad: 0, valor: 0, subtotal: 0 }
];

get total() {
  return this.registros.reduce((sum, r) => sum + (r.subtotal || 0), 0);
}

onCajaChange() {
  this.registros = [{ tipoDinero: 'M', cantidad: 0, valor: 0, subtotal: 0 }];
}

calcularSubtotal(index: number) {
  const r = this.registros[index];
  r.subtotal = (Number(r.cantidad) || 0) * (Number(r.valor) || 0);
}

agregarFila() {
  this.registros.push({ tipoDinero: 'M', cantidad: 0, valor: 0, subtotal: 0 });
}

eliminarFila(index: number) {
  this.registros.splice(index, 1);
}

grabar() {
  console.log('Grabando registros:', this.registros, 'Total:', this.total);
}

cancelar() {
  this.registros = [{ tipoDinero: 'M', cantidad: 0, valor: 0, subtotal: 0 }];
  this.cajaSeleccionada = null;
}

crearCaja() {
  console.log("Crear caja...");
}


}
