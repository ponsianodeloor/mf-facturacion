import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MoneyDirective } from '../../../../../shared/directives/money.directive';

@Component({
  selector: 'app-form-pago-efectivo',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule, MatIconModule, CommonModule, MoneyDirective],
  templateUrl: './form-pago-efectivo.component.html',
  styleUrls: ['./form-pago-efectivo.component.scss']
})
export class FormPagoEfectivoComponent {
  @Input() data: any;
  @Output() formDataSaved = new EventEmitter<any>();

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      valorPago: [null, [Validators.required, Validators.min(0)]],
      idCatalogoMedioPago: [null],
      idCatalogoBanco: [null],
      refTransferencia: [null]
    });

  }

  ngOnInit(): void {
    //console.log('Datos recibidos del formulario padre:', this.data);
  }

  onSubmit(): void {
    if (this.form.valid) {
      const formData = {
        ...this.form.value,
        tipoPago: 'Efectivo',
        nombreBanco: null
      };
      //console.log('Formulario Efectivo válido:', formData);
      this.formDataSaved.emit(formData);
    } else {
      console.log('Formulario inválido');
    }
  }
}
