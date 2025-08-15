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

  constructor(private fb: FormBuilder, private catalogoService: CatalogoAuxiliarService) {
    this.form = this.fb.group({
      valorPago: [null, [Validators.required, Validators.min(0)]],
      idCatalogoMedioPago: [null],
      idCatalogoBanco: [null, Validators.required],
      refTransferencia: [null, [Validators.required, Validators.maxLength(50)]]
    });
  }

    ngOnInit(): void {
    this.loadCatalogoBancos();
    console.log('Catalogo Bancos recibidos:', this.catalogoBancos);
    console.log('Input data recibida Formulario transferencia:', this.data);
  }

  onSubmit(): void {
    if (this.form.valid) {
      const formData = {
        ...this.form.value,
        tipoPago: 'Transferencia'
      };
      //console.log('Formulario Transferencia válido:', formData);
      this.formDataSaved.emit(formData);
    } else {
      console.log('Formulario inválido');
    }
  }

  loadCatalogoBancos(): void {
    this.isLoading = true;
    const nemonico = environment.V_BANCO; // Ejemplo de nemónico

    this.catalogoService.getCatalogoAuxiliar(nemonico).subscribe({
      next: (response) => {
        this.catalogoBancos = response;
        this.isLoading = false;
        console.log('Catalogo loaded:', response);
      },
      error: (error) => {
        console.error('Error al cargar el catálogo:', error);
        this.isLoading = false;
      }
    });

  }

}
