import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { Deposito } from '../../api/deposito';
import { FileUploadComponent } from '../../../../shared/components/file-upload/file-upload.component';
import { MoneyDirective } from '../../../../shared/directives/money.directive';
import { CedulaValidator } from '../../../../core/validator/cedulaValidator';
import { ToastrService } from 'ngx-toastr';
import { CatalogoAuxiliarService } from '../../../../shared/services/catalogo-auxiliar.service';
import { environment } from '../../../../../environments/environment';
import { InputValidatorsService } from '../../../../core/validator/input-validators.service';
import {
  CedulaInputDirective,
  NombresApellidosDirective,
  CuentaBancariaDirective,
  CodigoDepositoDirective,
  ObservacionesDirective,
  AlfanumericoDirective,
} from '../../../../core/validator/input-directives';
import { DepositosNotariaService } from '../../../../shared/services/depositos-notaria.service';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-form-deposito',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    FileUploadComponent,
    MoneyDirective,
    CedulaInputDirective,
    NombresApellidosDirective,
    CuentaBancariaDirective,
    CodigoDepositoDirective,
    ObservacionesDirective,
    AlfanumericoDirective,
    MatSelectModule,
  ],
  templateUrl: './form-deposito.component.html',
  styleUrl: './form-deposito.component.scss',
})
export class FormDepositoComponent implements OnInit {
  idNotaria!: number;
  form!: FormGroup;
  isEditMode = false;
  isOnlyView: boolean = false;

  tiposDeposito!: any[];
  bancos!: any[];

  MAX_DATE: Date = new Date();
  MIN_DATE: Date = new Date(new Date().setMonth(new Date().getMonth() - 1, new Date().getDate() + 1));
  uuidSolicitud!: string;
  nombreArchivo!: string;

  cedulasValidas: string[] = [];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<FormDepositoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Deposito,
    private notification: ToastrService,
    private toastr: ToastrService,
    private catalogoAuxiliarService: CatalogoAuxiliarService,
    private depositosNotariaService: DepositosNotariaService,
  ) { }

  ngOnInit(): void {
    const userSelected = localStorage.getItem('userSelected');
    if (userSelected) {
      try {
        const userData = JSON.parse(userSelected);
        this.idNotaria = userData.idNotaria || 0;
      } catch (error) {
        console.error('Error parsing userSelected from localStorage:', error);
        this.idNotaria = 0;
      }
    } else {
      this.idNotaria = 0;
    }

    this.initForm(this.data);
    if (this.data) {
      this.isEditMode = true;
      this.form.patchValue(this.data);
    }

    this.catalogoAuxiliarService.getCatalogoAuxiliar(environment.V_TIPO_DEPOSITO).subscribe({
      next: (resp) => {
        this.tiposDeposito = resp.map((item: any) => ({
          id: item.id,
          nombre: item.nombre
        }));
      },
      error: (error) => {
        console.log(error);
      }
    });

    this.catalogoAuxiliarService.getCatalogoAuxiliar(environment.V_BANCO).subscribe({
      next: (resp) => {
        this.bancos = resp.map((item: any) => ({
          id: item.id,
          nombre: item.nombre
        }));
      },
      error: (error) => {
        console.log(error);
      }
    });

    this.depositosNotariaService.getFuncionariosNotaria(this.idNotaria).subscribe({
      next: (resp) => {
        this.cedulasValidas = resp.map((item: any) => item.identificacion);
      },
      error: (error) => {
        console.log(error);
      }
    });
  }

  private initForm(data?: any): void {
    const fechaFormato = this.formatDate(this.MAX_DATE);
    const baseFormGroup = {
      idNotaria: [this.idNotaria, Validators.required],
      numeroDeposito: ['', [Validators.required, InputValidatorsService.soloAlfanumerico()]],
      fechaDeposito: ['', Validators.required],
      fechaRegistro: [fechaFormato],
      monto: ['', [Validators.required, Validators.min(0.01)]],
      idCodigoTipoDeposito: ['', Validators.required],
      archivoComprobante: ['', Validators.required],
      observaciones: [''],
      nombres_depositante: ['', Validators.maxLength(200)],
      apellidos_depositante: ['', Validators.maxLength(200)],
      cedula_depositante: ['', [
        Validators.minLength(10),
        Validators.maxLength(13),
        CedulaValidator.validate
      ]],
      numero_cuenta_consejo: ['', Validators.required],
      idCodigoBanco: ['', Validators.required],
      referenciaComprobante: ['', Validators.maxLength(30)],
      email: ['', [InputValidatorsService.emailValido(), Validators.maxLength(50)]]
    };

    if (data) {
      this.form = this.fb.group({
        id: [''],
        ...baseFormGroup
      });

      this.loadDepositoData(data.id);
    } else {
      // Modo creación
      this.form = this.fb.group(baseFormGroup);
    }
  }

  private loadDepositoData(id: number): void {
    this.depositosNotariaService.obtenerPorId(id).subscribe({
      next: (value) => {
        if (value) {
          // Transformar los datos del backend al formato del formulario
          const formData = {
            id: value.id,
            idNotaria: value.idNotaria,
            fechaDeposito: value.fechaDeposito,
            numeroDeposito: value.numeroDeposito,
            fechaRegistro: value.fechaRegistro,
            monto: value.monto,
            idCodigoTipoDeposito: value.idCodigoTipoDeposito,
            archivoComprobante: value.archivoComprobante,
            observaciones: value.observaciones,
            nombres_depositante: value.nombresDepositante || '',
            apellidos_depositante: value.apellidosDepositante || '',
            cedula_depositante: value.cedulaDepositante || '',
            numero_cuenta_consejo: value.numeroCuentaConsejo || '',
            idCodigoBanco: value.idCodigoBanco,
            referenciaComprobante: value.referenciaComprobante || '',
            email: value.email || ''
          };
          this.nombreArchivo = 'Deposito_'+value.numeroDeposito+'.pdf'
          this.form.patchValue(formData);
        }
      },
      error: (error) => {
        console.error('Error al obtener el depósito:', error);
        this.toastr.error('Error al cargar los datos del depósito');
      }
    });
  }

  private transformFormDataToBackend(formData: any): any {
    const baseData = {
      id: formData.id,
      idNotaria: formData.idNotaria,
      fechaDeposito: formData.fechaDeposito,
      numeroDeposito: formData.numeroDeposito,
      monto: formData.monto,
      idCodigoTipoDeposito: formData.idCodigoTipoDeposito,
      archivoComprobante: formData.archivoComprobante,
      observaciones: formData.observaciones,
      nombresDepositante: formData.nombres_depositante || '',
      apellidosDepositante: formData.apellidos_depositante || '',
      cedulaDepositante: formData.cedula_depositante || '',
      numeroCuentaConsejo: formData.numero_cuenta_consejo || '',
      idCodigoBanco: formData.idCodigoBanco,
      referenciaComprobante: formData.referenciaComprobante || '',
      email: formData.email || ''
    };

    // Solo incluir fechaRegistro si no es modo edición
    if (!this.isEditMode) {
      baseData['fechaRegistro'] = formData.fechaRegistro;
    }

    return baseData;
  }

  onSubmit(): void {
    if (this.form.valid) {
      const formValue = this.form.value;

      if (formValue.monto) {
        formValue.monto = parseFloat(
          formValue.monto.toString().replace(/[^0-9.-]+/g, '')
        );
      }

      if (formValue.fechaRegistro) {
        if (typeof formValue.fechaRegistro === 'string') {
          const [day, month, year] = formValue.fechaRegistro.split('/');
          formValue.fechaRegistro = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        }
      } else {
        formValue.fechaRegistro = new Date();
      }

      // Transformar los datos del formulario al formato del backend
      const backendData = this.transformFormDataToBackend(formValue);

      if (this.isEditMode) {
        this.onUpdate(backendData);
      } else {
        this.onCreate(backendData);
      }
    } else {
      this.markFormGroupTouched();

      // Mostrar mensaje de error con los campos inválidos
      const invalidControls = Object.keys(this.form.controls)
        .filter(key => this.form.get(key)?.invalid)
        .map(key => {
          switch(key) {
            case 'numeroDeposito': return 'Número de Referencia';
            case 'fechaDeposito': return 'Fecha de Depósito';
            case 'monto': return 'Monto';
            case 'idCodigoTipoDeposito': return 'Tipo de Depósito';
            case 'numero_cuenta_consejo': return 'Número de Cuenta del Consejo';
            case 'idCodigoBanco': return 'Banco';
            case 'archivoComprobante': return 'Archivo del Comprobante';
            default: return key;
          }
        });

      this.toastr.error(`Por favor complete los siguientes campos: ${invalidControls.join(', ')}`);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onCreate(data: any): void {
    this.depositosNotariaService.crear(data).subscribe({
      next: (response) => {
        this.dialogRef.close('recargar');
      },
      error: (error) => {
        console.error('Error al crear el depósito:', error);
        this.toastr.error('Error al crear el depósito');
      }
    });
  }

  onUpdate(data: any): void {
    this.depositosNotariaService.actualizar(data.id, data).subscribe({
      next: (response) => {
        this.dialogRef.close('recargar');
      },
      error: (error) => {
        console.error('Error al actualizar el depósito:', error);
        this.toastr.error('Error al actualizar el depósito');
      }
    });
  }

  onDelete(): void {
    this.depositosNotariaService.eliminar(this.form.get('id')?.value).subscribe({
      next: (response) => {
        this.dialogRef.close('recargar');
      },
      error: (error) => {
      console.error('Error al eliminar el depósito:', error);
      this.toastr.error('Error al eliminar el depósito');
    }
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach((key) => {
      const control = this.form.get(key);
      control?.markAsTouched();
    });
  }

  formatCurrency(event: any): void {
    let value = event.target.value;
    value = value.replace(/[^0-9.-]+/g, '');
    if (value) {
      const number = parseFloat(value);
      if (!isNaN(number)) {
        event.target.value = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(number);
      }
    }
  }

  onMontoFocus(event: any): void {
    event.target.value = '';
  }

  onMontoBlur(event: any): void {
    this.formatCurrency(event);
  }

  // Getters
  get fechaDeposito() {
    return this.form.get('fechaDeposito');
  }
  get numeroDeposito() {
    return this.form.get('numeroDeposito');
  }
  get monto() {
    return this.form.get('monto');
  }
  get idCodigoTipoDeposito() {
    return this.form.get('idCodigoTipoDeposito');
  }
  get archivoComprobante() {
    return this.form.get('archivoComprobante');
  }
  get estadoConciliacion() {
    return this.form.get('estadoConciliacion');
  }
  get observaciones() {
    return this.form.get('observaciones');
  }
  get nombres_depositante() {
    return this.form.get('nombres_depositante');
  }
  get apellidos_depositante() {
    return this.form.get('apellidos_depositante');
  }
  get cedula_depositante() {
    return this.form.get('cedula_depositante');
  }
  get numero_cuenta_consejo() {
    return this.form.get('numero_cuenta_consejo');
  }
  get idCodigoBanco() {
    return this.form.get('idCodigoBanco');
  }
  get referenciaComprobante() {
    return this.form.get('referenciaComprobante');
  }
  get email() {
    return this.form.get('email');
  }

  onCedulaBlur() {
    const cedulaCtrl = this.form.get('cedula_depositante');
    if (cedulaCtrl?.valid) {
      const cedula = cedulaCtrl.value;

      if (cedula.length === 10) {
        if (!CedulaValidator.validate(cedula)) {
          this.toastr.error(
            'La cédula ingresada no es válida. Por favor, verifique el número.'
          );
          this.form.get('cedula_depositante')?.setValue('');
          this.form.get('nombres_depositante')?.enable();
          this.form.get('apellidos_depositante')?.enable();
          return;
        }
      } else {
        this.form.get('nombres_depositante')?.enable();
        this.form.get('apellidos_depositante')?.enable();
      }
    }
  }

  controlInputMaxLength(event: any, maxLength: number): void {
    const input = event.target as HTMLInputElement;
    const currentValue = input.value;

    if (currentValue.length >= maxLength && event.keyCode !== 8) {
      event.preventDefault();
      this.toastr.warning(`El campo no puede tener más de ${maxLength} caracteres`);
    }
  }

  controlInputText(event: any): void {
    const pattern = /[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g;
    const inputChar = String.fromCharCode(event.charCode);

    if (pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  controlInputNumber(event: any): void {
    const pattern = /[^0-9.]/g;
    const inputChar = String.fromCharCode(event.charCode);

    if (pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  controlInputObservacion(event: any): void {
    const pattern = /[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.,\-_/]/g;
    const inputChar = String.fromCharCode(event.charCode);

    if (pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  onfileSend(event: any) {
    this.nombreArchivo = event.fileName;
    this.uuidSolicitud = event.uuidSolicitud;
    this.form.get('archivoComprobante')?.setValue(event.uuidSolicitud);
  }

  onMessage(event: any) {
    switch (event.type) {
      case 'error':
        this.toastr.error(event.message);
        break;
      case 'info':
        this.toastr.info(event.message);
        break;

      case 'warning':
        this.toastr.warning(event.message);
        break;

      case 'success':
        this.toastr.success(event.message);
        break;

      default:
        break;
    }
  }

  private formatDate(date: Date): string {
    if (!date) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }
}
