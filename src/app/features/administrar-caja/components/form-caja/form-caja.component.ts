import { Component, OnInit, Inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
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
import { CatalogoAuxiliarService } from '../../../../shared/services/catalogo-auxiliar.service';
import { environment } from '../../../../../environments/environment';
import {
  NumericoDirective,
  ObservacionesDirective,
} from '../../../../core/validator/input-directives';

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
    MatIconModule,
    NumericoDirective,
    ObservacionesDirective,
  ],
  templateUrl: './form-caja.component.html',
  styleUrl: './form-caja.component.scss',
})
export class FormCajaComponent implements OnInit {
  cajaForm!: FormGroup;
  estado = [
    { value: 'A', label: 'Activa' },
    { value: 'I', label: 'Inactiva' },
  ];
  idNotaria: number =
    JSON.parse(localStorage.getItem('userSelected')).idNotaria | 0;
  estadoCreated!: number;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<FormCajaComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private recaudacionService: RecaudacionService,
    private toastr: ToastrService,
    private catalogoAuxiliarService: CatalogoAuxiliarService
  ) {
    this.initBasicForm();
  }

  ngOnInit(): void {
    this.updateFormWithServiceData();
  }

  private initBasicForm(): void {
    this.cajaForm = this.fb.group({
      id: [null],
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      idNotaria: [this.idNotaria],
      observacion: [''],
      estado: ['A'],
    });
  }

  private updateFormWithServiceData(): void {
    if (this.cajaForm && this.data) {
      this.cajaForm.patchValue({
        id: this.data.id || null,
        nombre: this.data.nombre || '',
        idNotaria: this.data.idNotaria || this.idNotaria,
        observacion: this.data.observacion || '',
        estado: this.data.estado || 'A',
      });
    }
  }

  onSubmit(): void {
    if (this.cajaForm.valid) {
      const cajaData: Caja = this.cajaForm.getRawValue();
      const isEditing = cajaData.id !== null && cajaData.id !== undefined;
      const estadoChanged = this.data?.estado !== cajaData.estado;

      // Si es edición y el estado cambió, primero actualizar el estado
      if (isEditing && estadoChanged) {
        this.updateCajaStatus(cajaData.id, cajaData.estado, () => {
          this.saveCaja(cajaData, isEditing);
        });
      } else {
        // Si no hay cambio de estado o es creación, guardar directamente
        this.saveCaja(cajaData, isEditing);
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  private updateCajaStatus(cajaId: number, newEstado: string | number, onSuccess: () => void): void {
    this.recaudacionService.toggleStatusCajaNotaria(cajaId, String(newEstado)).subscribe({
      next: () => {
        const estadoLabel = newEstado === 'A' ? 'Habilitado' : 'Deshabilitado';
        this.toastr.info(`El estado ha sido modificado a ${estadoLabel}`);
        onSuccess();
      },
      error: (err) => {
        console.warn('Error al cambiar estado:', err);
        this.toastr.warning('Error al cambiar el estado de la caja');
        onSuccess(); // Continuar con el guardado aunque falle el cambio de estado
      },
    });
  }

    private saveCaja(cajaData: Caja, isEditing: boolean): void {
    // Limpiar el objeto antes de enviarlo
    const cleanCajaData = this.cleanCajaData(cajaData, isEditing);

    this.recaudacionService.storeCajaNotaria(cleanCajaData).subscribe({
      next: (res) => {
        this.dialogRef.close(res);
        const message = isEditing
          ? 'Caja actualizada correctamente'
          : 'Caja creada correctamente';
        this.toastr.success(message, 'Éxito');
      },
      error: (err) => {
        const message = isEditing
          ? 'Error al actualizar la caja'
          : 'Error al crear la caja';
        this.toastr.error(err.error?.message || message, 'Error');
      },
    });
  }

  private cleanCajaData(cajaData: Caja, isEditing: boolean): any {
    if (isEditing) {
      // Para edición, mantener todos los campos incluyendo el id
      return cajaData;
    } else {
      // Para creación, eliminar el campo id y campos vacíos
      const { id, ...cleanData } = cajaData;

      // También eliminar campos con valores vacíos para optimizar
      Object.keys(cleanData).forEach(key => {
        if (cleanData[key] === '' || cleanData[key] === null || cleanData[key] === undefined) {
          delete cleanData[key];
        }
      });

      return cleanData;
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.cajaForm.controls).forEach((key) => {
      const control = this.cajaForm.get(key);
      control?.markAsTouched();
    });
  }

  resetForm(): void {
    this.cajaForm.reset({
      id: null,
      nombre: '',
      idNotaria: this.idNotaria,
      observacion: '',
      estado: 'A',
    });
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
