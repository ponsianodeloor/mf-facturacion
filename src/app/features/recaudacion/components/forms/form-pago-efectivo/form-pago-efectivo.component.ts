import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-form-pago-efectivo',
  standalone: true,
  imports: [],
  templateUrl: './form-pago-efectivo.component.html',
  styleUrl: './form-pago-efectivo.component.scss'
})
export class FormPagoEfectivoComponent {
  @Input() data: any;
}
