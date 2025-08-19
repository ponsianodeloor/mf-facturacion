import { Component, OnInit, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Caja } from '../../api/caja';
import { RecaudacionService } from '../../../../shared/services/recaudacion.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-form-caja',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule
  ],
  templateUrl: './form-caja.component.html',
  styleUrl: './form-caja.component.scss'
})
export class FormCajaComponent implements OnInit {
  cajaForm!: FormGroup;
  estadosCaja = [
    { value: 'A', label: 'Activa' },
    { value: 'I', label: 'Inactiva' },
    { value: 'C', label: 'Cerrada' }
  ];
  idNotaria: number = JSON.parse(localStorage.getItem('userSelected')).idNotaria | 0

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<FormCajaComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private recaudacionService: RecaudacionService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.cajaForm = this.fb.group({
      idCaja: [this.data?.idCaja || '', [Validators.required, Validators.minLength(1)]],
      idNotaria: [this.data?.idNotaria || this.idNotaria],
      estadoCaja: [this.data?.estadoCaja || '', Validators.required],
      observacion: [this.data?.observacion || '']
    });
  }

  onSubmit(): void {
    if (this.cajaForm.valid) {
      const cajaData: Caja = {
        idCaja: this.cajaForm.value.idCaja,
        idNotaria: this.cajaForm.value.idNotaria,
        estadoCaja: this.cajaForm.value.estadoCaja,
        observacion: this.cajaForm.value.observacion
      };
      this.recaudacionService.storeCajaNotaria(cajaData).subscribe({
        next: (res) => {
          this.dialogRef.close(res);
          this.toastr.success('Caja creada correctamente', 'Éxito');
        },
        error: (err) => {
          this.toastr.error(err.error.message, 'Error');
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.cajaForm.controls).forEach(key => {
      const control = this.cajaForm.get(key);
      control?.markAsTouched();
    });
  }

  resetForm(): void {
    this.cajaForm.reset();
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  getErrorMessage(controlName: string): string {
    const control = this.cajaForm.get(controlName);

    if (control?.hasError('required')) {
      return 'Este campo es requerido';
    }

    if (control?.hasError('minlength')) {
      return `Mínimo ${control.errors?.['minlength'].requiredLength} caracteres`;
    }

    if (control?.hasError('min')) {
      return `El valor mínimo es ${control.errors?.['min'].min}`;
    }

    return '';
  }
}
