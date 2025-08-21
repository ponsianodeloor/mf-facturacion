import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MoneyDirective } from '../../../../../shared/directives/money.directive';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../../../environments/environment';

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
  cantAcomulada: number = 0;
  cantTotal: number = 0;

  form: FormGroup;

  constructor(private fb: FormBuilder, private toastr: ToastrService) {
    this.form = this.fb.group({
      valorPago: [null, [Validators.required, Validators.min(0)]],
      idCatalogoMedioPago: [null],
      idCatalogoBanco: [null],
      referencia: [null],
      valorReal: [null, [Validators.required, Validators.min(0)]],
      valorDiferencia: [null]
    });

    // Suscribirse a cambios en valorReal
    this.form.get('valorReal')?.valueChanges.subscribe((valorReal) => {
      this.calcularValores(valorReal);
    });
  }

  private calcularValores(valorReal: any): void {
    console.log('3Calculando valores con valorReal:', valorReal);
    const valorRealNum = Number(valorReal) || 0;

    if (valorRealNum >= this.cantTotal) {
      // Si el valor ingresado es mayor o igual al total
      this.form.get('valorDiferencia')?.setValue(valorRealNum - this.cantTotal, { emitEvent: false });
      this.form.get('valorPago')?.setValue(this.cantTotal, { emitEvent: false });
      this.form.get('valorReal')?.setErrors(null);
    } else {
      // Si el valor ingresado es menor al total, mostrar mensaje de error
      //this.form.get('valorReal')?.setErrors({ insuficiente: true });
      this.form.get('valorDiferencia')?.setValue(0, { emitEvent: false });
      this.form.get('valorPago')?.setValue(valorRealNum, { emitEvent: false });
    }
  }

  ngOnInit(): void {
    // Deshabilitar el campo valorPago desde el FormGroup para evitar errores con el atributo disabled
    this.form.get('valorPago')?.disable();
    console.log('Datos recibidos del formulario padre:', this.data);
    console.log('Cantidad Acomulada:', this.data.acomulado);
    console.log('Cantidad Total:', this.data.total);
    this.cantAcomulada = this.data.acomulado;
    this.cantTotal = Number(this.data.total);

    // Set default value for idCatalogoMedioPago
    const defaultMedioPago = this.data.tipoPago.find((tipo: any) => tipo.nemonico === environment.PAGO_EFECTIVO)?.id;
    this.form.patchValue({ idCatalogoMedioPago: defaultMedioPago });
  }

  onSubmit(): void {
    this.cantAcomulada= isNaN(Number(this.data.acomulado)) ? 0 : Number(this.data.acomulado)  +  (isNaN(Number(this.form.value.valorPago)) ? 0 : Number(this.form.value.valorPago));
    console.log('Cantidad Acomulada actualizada:', this.cantAcomulada);
    console.log('Cantidad Total:', this.cantTotal);
    if (this.cantAcomulada > this.cantTotal) {
      console.warn('La cantidad ingresada excede el total.');
      this.toastr.error('La cantidad ingresada excede el total.');
      return;
    }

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
