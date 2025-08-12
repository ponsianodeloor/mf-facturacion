import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

@Component({
  selector: 'app-caja-apertura',
  standalone: true,
  imports: [ CommonModule, FormsModule ],
  templateUrl: './caja-apertura.component.html',
  styleUrl: './caja-apertura.component.scss'
})
export class CajaAperturaComponent {

  cajas = [
  { id: 1, nombre: 'Caja 1' },
  { id: 2, nombre: 'Caja 2' }
];
cajaSeleccionada: number | null = null;

nuevoRegistro = {
  tipoDinero: '',
  cantidad: 0,
  valor: 0
};

subtotal = 0;

onCajaChange() {
  console.log('Caja seleccionada:', this.cajaSeleccionada);
}

crearCaja() {
  console.log('Crear nueva caja');
  // lógica para crear una caja
}

calcularSubtotal() {
  this.subtotal = this.nuevoRegistro.cantidad * this.nuevoRegistro.valor;
}

}
