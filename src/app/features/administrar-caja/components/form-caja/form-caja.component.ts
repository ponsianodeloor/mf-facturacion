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
    this.catalogoAuxiliarService
      .getCatalogoAuxiliar(environment.NEMONICO_ESTADO_CAJA)
      .subscribe({
        next: (res) => {
          this.estadoCreated = res.find(
            (item: any) =>
              item.nemonico === environment.NEMONICO_ESTADO_CAJA_CREATE
          )?.id;
          this.updateFormWithServiceData();
        },
        error: (err) => {
          console.error('Error al obtener el catálogo auxiliar:', err);
          this.estadoCreated = 0;
          this.updateFormWithServiceData();
        },
      });
  }

  private initBasicForm(): void {
    this.cajaForm = this.fb.group({
      id: [null], // Agregar campo id para mantenerlo en edición
      idCaja: ['', [Validators.required, Validators.minLength(1)]],
      idNotaria: [this.idNotaria],
      estadoCaja: [0],
      observacion: [''],
      estado: ['A'],
    });
  }

  private updateFormWithServiceData(): void {
    if (this.cajaForm) {
      // Usar setValue para asegurar que todos los campos se actualicen, incluyendo el id
      this.cajaForm.setValue({
        id: this.data?.id || null,
        idCaja: this.data?.idCaja || '',
        idNotaria: this.data?.idNotaria || this.idNotaria,
        estadoCaja: this.data?.estadoCaja || this.estadoCreated,
        observacion: this.data?.observacion || '',
        estado: this.data?.estado || 'A',
      });
    }
  }

  onSubmit(): void {
    if (this.cajaForm.valid) {
      let estado = this.cajaForm.get('estado').value;
      if (this.data.estado != estado) {
        this.recaudacionService
          .toggleStatusCajaNotaria(this.data.id, estado)
          .subscribe({
            next: (value) => {
              console.log(value);
              this.toastr.info(
                'El estado ah sido modificado a ' + estado == 'A'
                  ? 'Habilitado'
                  : 'Deshabilitado'
              );

              const cajaData: Caja = this.cajaForm.getRawValue();

              // Determinar si es creación o edición basado en la presencia del id
              const isEditing =
                cajaData.id !== null && cajaData.id !== undefined;

              this.recaudacionService.storeCajaNotaria(cajaData).subscribe({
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
            },
            error: (err) => {
              console.warn(err);
            },
          });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.cajaForm.controls).forEach((key) => {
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
