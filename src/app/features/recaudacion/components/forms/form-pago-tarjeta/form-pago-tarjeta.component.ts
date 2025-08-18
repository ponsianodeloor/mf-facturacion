import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { CommonModule } from '@angular/common';
import { MoneyDirective } from '../../../../../shared/directives/money.directive';
import { environment } from '../../../../../../environments/environment';
import { CatalogoAuxiliarService } from '../../../../../shared/services/catalogo-auxiliar.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-form-pago-tarjeta',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule, MatIconModule, CommonModule, MoneyDirective, MatSelectModule, MatOptionModule],
  templateUrl: './form-pago-tarjeta.component.html',
  styleUrls: ['./form-pago-tarjeta.component.scss']
})
export class FormPagoTarjetaComponent {
  @Input() data: any;
  @Output() formDataSaved = new EventEmitter<any>();
  form: FormGroup;
  isLoading = false;
  catalogoBancos: any[] = [];
  cantAcomulada: number = 0;
  cantTotal: number = 0;

  constructor(private fb: FormBuilder, private catalogoService: CatalogoAuxiliarService,private toastr: ToastrService) {
    this.form = this.fb.group({
      valorPago: [null, [Validators.required, Validators.min(0)]],
      idCatalogoMedioPago: [null],
      idCatalogoBanco: [null, Validators.required],
      refTransferencia: [null, [Validators.required, Validators.maxLength(50)]]
    });
  }

    ngOnInit(): void {
    this.catalogoBancos = this.data.catalogoBancos;
    //console.log('Catalogo Bancos recibidos:', this.catalogoBancos);
    //console.log('Input data recibida Formulario transferencia:', this.data);
    console.log('Datos recibidos del formulario padre:', this.data);
    console.log('Cantidad Acomulada:', this.data.acomulado);
    this.cantAcomulada = this.data.acomulado;
    this.cantTotal = Number(this.data.total);

    // Set default value for idCatalogoMedioPago
    const defaultMedioPago = this.data.tipoPago.find((tipo: any) => tipo.nemonico === environment.PAGO_EFECTIVO)?.id;
    this.form.patchValue({ idCatalogoMedioPago: defaultMedioPago });
  }

  onSubmit(): void {
    this.cantAcomulada= isNaN(Number(this.data.acomulado)) ? 0 : Number(this.data.acomulado)  +  (isNaN(Number(this.form.value.valorPago)) ? 0 : Number(this.form.value.valorPago));
    console.log('Cantidad Acomulada actualizada:', this.cantAcomulada);

    if (this.cantAcomulada > this.cantTotal) {
      console.warn('La cantidad ingresada excede el total.');
      this.toastr.error('La cantidad ingresada excede el total.');
      return;
    }

    if (this.form.valid) {
      const formData = {
        ...this.form.value,
        tipoPago: 'Tarjeta',
        nombreBanco: this.catalogoBancos.find(banco => banco.id === this.form.value.idCatalogoBanco)?.nombre || null
      };
      //console.log('Formulario Transferencia válido:', formData);
      this.formDataSaved.emit(formData);
    } else {
      console.log('Formulario inválido');
    }
  }

}
