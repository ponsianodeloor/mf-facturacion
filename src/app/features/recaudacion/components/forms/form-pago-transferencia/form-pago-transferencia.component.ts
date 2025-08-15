import { Component, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MoneyDirective } from '../../../../../shared/directives/money.directive';
import { environment } from '../../../../../../environments/environment';

@Component({
  selector: 'app-form-pago-transferencia',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule, MatIconModule, CommonModule, MoneyDirective],
  templateUrl: './form-pago-transferencia.component.html',
  styleUrls: ['./form-pago-transferencia.component.scss']
})
export class FormPagoTransferenciaComponent {
    @Input() data: any;
  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      valorPago: [null, [Validators.required, Validators.min(0)]],
      idCatalogoMedioPago: [null],
      idCatalogoBanco: [null, Validators.required],
      refTransferencia: [null, [Validators.required, Validators.maxLength(50)]]
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      console.log('Formulario válido:', this.form.value);
    } else {
      console.log('Formulario inválido');
    }
  }

/*   loadCatalogoBancos(): void {
    this.isLoading = true;
    // Aquí debes especificar el nemónico que necesitas
    const nemonico = environment.NEMONICO_BANCO; // Ejemplo de nemónico

    this.catalogoService.getCatalogoAuxiliar(nemonico).subscribe({
      next: (response) => {
        this.catalogoItems = response;
        this.isLoading = false;
        console.log('Catalogo loaded:', response);
      },
      error: (error) => {
        console.error('Error al cargar el catálogo:', error);
        this.isLoading = false;
      }
    });

  }
 */


}
