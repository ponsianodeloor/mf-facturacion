import {Component, OnInit} from '@angular/core';
import {GestionNotariasService} from "../../../../../shared/services/gestion-notarias.service";
import {EnvironmentService} from "../../../../../shared/services/environment.service";
import {AuxCatalogByFatherMnemonic} from "../../../../../shared/interfaces/aux-catalog-by-father-mnemonic";
import {DecimalPipe, NgForOf, NgIf, NgStyle} from "@angular/common";
import {ToastrService} from "ngx-toastr";
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {
  MatCell,
  MatCellDef,
  MatColumnDef, MatFooterCell, MatFooterCellDef, MatFooterRow, MatFooterRowDef,
  MatHeaderCell,
  MatHeaderCellDef, MatHeaderRow, MatHeaderRowDef,
  MatRow, MatRowDef,
  MatTable
} from "@angular/material/table";
import {MatFormField, MatLabel} from "@angular/material/form-field";
import {MatInput} from "@angular/material/input";
import {MatButton} from "@angular/material/button";
import {MatDivider} from "@angular/material/divider";
import {UserSelected} from "../../../../../shared/interfaces/user-selected";
import {ValidarCajaAbierta, ValidarCajaAbiertaResponse} from "../../../../../shared/interfaces/validar-caja-abierta";
import {PesnotService} from "../../../../../shared/services/pesnot.service";
import {VsIngresosMedioPago} from "../../../../../shared/interfaces/vs-ingresos-medio-pago";
import {CajaAperturaCierre} from "../../../../../shared/interfaces/caja-apertura-cierre";
import {AuxCatalogByMnemonic} from "../../../../../shared/interfaces/aux-catalog-by-mnemonic";
import {Router} from "@angular/router";

@Component({
  selector: 'app-close-account-cash-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DecimalPipe,
    NgIf,
    MatTable,
    MatHeaderCell,
    MatColumnDef,
    MatFormField,
    MatInput,
    MatCellDef,
    MatHeaderCellDef,
    MatRow,
    MatCell,
    MatHeaderRow,
    MatButton,
    MatHeaderRowDef,
    MatRowDef,
    MatFooterRow,
    MatFooterRowDef,
    MatFooterCell,
    MatFooterCellDef,
    MatLabel
  ],
  templateUrl: './close-account-cash-form.component.html',
  styleUrl: './close-account-cash-form.component.scss'
})
export class CloseAccountCashFormComponent implements OnInit {

  mnemonicDenominationCoin: string = '';
  mnemonicDenominationDollar: string = '';

  denominationCoinData: AuxCatalogByFatherMnemonic[] = [];
  denominationDollarData: AuxCatalogByFatherMnemonic[] = [];

  form!: FormGroup;
  loading = false;

  // Valor esperado de cierre (puede venir de servicio)
  expectedCloseValue: number = 0.00;

  userSelected: UserSelected = {
    idPersona: 0,
    nombres: '',
    apellidos: '',
    correoElectronico: '',
    idCargo: 0,
    cargo: '',
    idDependencia: 0,
    nombreDependencia: '',
    idPuesto: 0,
    idPuestoFuncionario: 0,
    nombrePuesto: '',
    esPrincipal: false,
    idAcronimoNotaria: '',
    idNotaria: 0
  };

  validateOpenCash: ValidarCajaAbierta = {
    idNotaria: 0,
    idCajero: 0
  }

  validateOpenCashResponse: ValidarCajaAbiertaResponse = {
    message: '',
    cajaAbierta: {
      id: 0,
      idCaja: '',
      idCajero: '',
      idNotaria: '',
      fechaAbre: '',
      fechaCierra: null,
      estadoCaja: '',
      saldoAbre: '',
      saldoCierra: null,
      saldoDiferencia: null,
      estado: ''
    },
    tieneCajaAbierta: false,
    totalValorApertura: ''
  };

  vsIncomePayment: VsIngresosMedioPago[];
  initialNonCashTotal = 0;

  mnemonicCloseCash = '';
  mnemonic: AuxCatalogByMnemonic = {
    id: 0,
    nemonico: '',
    nombre: '',
    orden: 0,
    descripcion: ''
  }

  closeCash: CajaAperturaCierre = {
    saldoCierra: 0,
    saldoDiferencia: 0,
    observaciones: '',
    estadoCaja: 0
  }

  displayedColumns = ['denominacion', 'cantidad', 'subtotal'];
  displayedIncomeColumns = ['formaDePago', 'valorRecaudado'];

  constructor(
    private router: Router,
    private environmentService: EnvironmentService,
    private gestionNotariasService: GestionNotariasService,
    private pesnotService: PesnotService,
    private fb: FormBuilder,
    private toastrService: ToastrService
  ) {
    this.mnemonicDenominationCoin = this.environmentService.getDenominationCoin();
    this.mnemonicDenominationDollar = this.environmentService.getDenominationDollar();
    this.mnemonicCloseCash = this.environmentService.getCloseCash();
  }

  async ngOnInit(): Promise<void> {
    this.loading = true;
    try {
      await this.getUserSelectedFromLocalStorage();

      await this.getByMnemonicAsync(this.mnemonicCloseCash);
      this.closeCash.estadoCaja = this.mnemonic.id;

      await this.initForm();
    } catch (e) {
      this.toastrService.error('Error al inicializar el formulario', 'Error');
    } finally {
      this.loading = false;
    }
  }

  // Función para redirigir
  redirectToOpenCash(): void {
    this.router.navigate(['facturacion/recaudacion/aperturar-caja']);
  }

  //Obtiene el usuario seleccionado del localStorage
  async getUserSelectedFromLocalStorage() {
    const userSelected = localStorage.getItem('userSelected');
    if (userSelected) {
      this.userSelected = JSON.parse(userSelected);
      this.validateOpenCash.idNotaria = this.userSelected.idNotaria;
      this.validateOpenCash.idCajero = this.userSelected.idPersona;
      await this.postValidateOpenCashAsync(this.validateOpenCash);
    }else{
      this.toastrService.error('No se ha seleccionado un usuario', 'Error', { timeOut: 3000 });
    }
  }

  orderMnemonicFather(auxCatalog: AuxCatalogByFatherMnemonic[]): AuxCatalogByFatherMnemonic[] {
    return [...auxCatalog].sort((a, b) => a.orden - b.orden);
  }

  getByMnemonicFatherAsync(fatherMnemonic: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.gestionNotariasService.getByMnemonicFather(fatherMnemonic).subscribe({
        next: (data) => {
          if (fatherMnemonic === this.mnemonicDenominationCoin) {
            this.denominationCoinData = this.orderMnemonicFather(data);
          } else if (fatherMnemonic === this.mnemonicDenominationDollar) {
            this.denominationDollarData = this.orderMnemonicFather(data);
          }
          resolve();
        },
        error: (error) => {
          this.toastrService.error('Error al cargar los catálogos auxiliares', 'Error');
          reject(error);
        }
      });
    });
  }

  getByMnemonicAsync(mnemonic: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.gestionNotariasService.getByMnemonic(mnemonic).subscribe({
        next: (data) => {
          this.mnemonic = data;
          resolve();
        },
        error: (error) => {
          this.toastrService.error('Error al cargar los catálogos auxiliares', 'Error');
          reject(error);
        }
      });
    });
  }

  async getIncomePaymentByIdCashAsync(idCashOpeningClosing: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.pesnotService.getIncomePaymentByIdCash(idCashOpeningClosing).subscribe({
        next: (data) => {
          this.vsIncomePayment = data;
          // Sumar solo los valores con formaDePago "Efectivo"
          const efectivoTotal = (this.vsIncomePayment || [])
            .filter(item => item.formaDePago === 'Efectivo')
            .reduce((acc, item) => acc + Number(item.valorRecaudado || 0), 0);
          this.expectedCloseValue += efectivoTotal;
          // Calcular total recaudado sin efectivo
          const nonCashTotal = (this.vsIncomePayment || [])
            .filter(item => item.formaDePago !== 'Efectivo')
            .reduce((acc, item) => acc + Number(item.valorRecaudado || 0), 0);
          this.initialNonCashTotal = nonCashTotal;
          if (this.form) {
            this.form.get('nonCashTotal')?.setValue(this.initialNonCashTotal);
          }
          resolve();
        },
        error: (error) => {
          this.toastrService.error('Error al obtener ingresos por caja', 'Error');
          reject(error);
        }
      });
    });
  }

  async postValidateOpenCashAsync(payload: ValidarCajaAbierta): Promise<void> {
    return new Promise((resolve, reject) => {
      this.gestionNotariasService.postValidateOpenCash(payload).subscribe({
        next: async (data) => {
          this.validateOpenCashResponse = data;
          this.expectedCloseValue = Number(this.validateOpenCashResponse.totalValorApertura) || 0;
          if(!this.validateOpenCashResponse.tieneCajaAbierta)
            this.redirectToOpenCash();
          await this.getIncomePaymentByIdCashAsync(this.validateOpenCashResponse.cajaAbierta.id);
          resolve();
        },
        error: (error) => {
          this.toastrService.error('Error al validar caja abierta', 'Error');
          reject(error);
        }
      });
    });
  }

  private async initForm(): Promise<void> {
    try {
      await Promise.all([
        this.getByMnemonicFatherAsync(this.mnemonicDenominationCoin),
        this.getByMnemonicFatherAsync(this.mnemonicDenominationDollar),
      ]);
    } catch (err) {
      // ya se mostró el toastr en getByMnemonicFatherAsync
      console.error('Error al cargar catálogos:', err);
    }

    this.form = this.fb.group({
      coins: this.fb.array(
        this.denominationCoinData.map((c) =>
          this.fb.group({
            id: [c.id],
            nemonico: [c.nemonico],
            descripcion: [c.descripcion],
            valor: [this.toNumber(c.nombre)], // "0.10" -> 0.1
            cantidad: [0, [Validators.min(0), Validators.pattern(/^(0|[1-9]\d*)$/)]],
          })
        )
      ),
      bills: this.fb.array(
        this.denominationDollarData.map((b) =>
          this.fb.group({
            id: [b.id],
            nemonico: [b.nemonico],
            descripcion: [b.descripcion],
            valor: [this.toNumber(b.nombre)], // "10.00" -> 10
            cantidad: [0, [Validators.min(0), Validators.pattern(/^(0|[1-9]\d*)$/)]],
          })
        )
      ),
      nonCashTotal: [this.initialNonCashTotal, [Validators.min(0), Validators.pattern(/^(0|[1-9]\d*)(\.\d{1,2})?$/)]],
      observations: ['']
    });

    this.form.valueChanges.subscribe(() => this.updateObservationValidator());
    this.updateObservationValidator();
  }

  // --- Getters de conveniencia ---
  get coins(): FormArray {
    return this.form.get('coins') as FormArray;
  }

  get bills(): FormArray {
    return this.form.get('bills') as FormArray;
  }

  get nonCashTotal(): number {
    return this.toNumber(this.form?.get('nonCashTotal')?.value);
  }

  get globalDifference(): number {
    return this.totalCounted + this.nonCashTotal - this.totalValorRecaudado - Number(this.validateOpenCashResponse.totalValorApertura);
  }

  // --- Cálculos ---
  get totalCounted(): number {
    if (!this.form) return 0;
    const sum = (arr: FormArray) =>
      arr.controls.reduce((acc: number, ctrl: any) => {
        const v = Number(ctrl.value?.valor) || 0;
        const q = Number(ctrl.value?.cantidad) || 0;
        return acc + v * q;
      }, 0);
    return sum(this.coins) + sum(this.bills);
  }

  get difference(): number {
    return this.totalCounted - (this.expectedCloseValue ?? 0);
  }

  get totalValorRecaudado(): number {
    return (this.vsIncomePayment || []).reduce((acc, el) => acc + (el.valorRecaudado || 0), 0);
  }

  private updateObservationValidator(): void {
    const obsCtrl = this.form.get('observations');
    if (this.globalDifference !== 0) {
      obsCtrl?.setValidators([Validators.required]);
    } else {
      obsCtrl?.clearValidators();
    }
    obsCtrl?.updateValueAndValidity({emitEvent: false});
  }

  preventLeadingZero(event: KeyboardEvent): void {
    const input = event.target as HTMLInputElement;
    if (/^\d$/.test(event.key)) {
      if (input.value === '0') {
        event.preventDefault();
        input.value = event.key;
        input.dispatchEvent(new Event('input'));
      }
    }
  }

  preventLeadingZeroDecimal(event: KeyboardEvent): void {
    const input = event.target as HTMLInputElement;
    if (event.key === '.') {
      return;
    }
    if (/^\d$/.test(event.key)) {
      if (input.value === '0') {
        event.preventDefault();
        input.value = event.key;
        input.dispatchEvent(new Event('input'));
      }
    }
  }

  async postCloseCash(payload: CajaAperturaCierre): Promise<void> {
    return new Promise((resolve, reject) => {
      this.gestionNotariasService.postCloseCash(this.validateOpenCashResponse.cajaAbierta.id, payload).subscribe({
        next: async (data) => {
          console.log(data);
          this.toastrService.success('Caja cerrada correctamente', 'Éxito');
          resolve();
        },
        error: (error) => {
          this.toastrService.error('Error al validar caja abierta', 'Error');
          reject(error);
        }
      });
    });
  }

  // --- Submit ---
  onSubmit(): void {
    if (!this.form) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastrService.error('Revisa los datos del formulario', 'Error');
      return;
    }
    const payload = {
      expectedCloseValue: this.expectedCloseValue,
      totalCounted: this.totalCounted,
      difference: this.difference,
      nonCashTotal: this.nonCashTotal,
      globalDifference: this.globalDifference,
      observations: this.form.get('observations')?.value,
      coins: this.coins.value,
      bills: this.bills.value,
    };
    console.log('Cierre de caja:', payload);
    // TODO: enviar a tu backend

    this.closeCash.saldoCierra = this.totalCounted;
    this.closeCash.saldoDiferencia = this.globalDifference;
    this.closeCash.observaciones = this.form.get('observations')?.value || '';

    this.postCloseCash(this.closeCash).then(() => {
      // Limpiar el formulario después de cerrar la caja
      this.form.reset();
      this.coins.clear();
      this.bills.clear();
      this.redirectToOpenCash();
    }).catch(error => {
      console.error('Error al cerrar la caja:', error);
      this.toastrService.error('Error al cerrar la caja', 'Error');
    });
  }

  // --- Utils ---
  private toNumber(value: string | number | null | undefined): number {
    if (value == null) return 0;
    if (typeof value === 'number') return value;
    const cleaned = value.replace(',', '.');
    const n = Number.parseFloat(cleaned);
    return Number.isFinite(n) ? n : 0;
  }

}
