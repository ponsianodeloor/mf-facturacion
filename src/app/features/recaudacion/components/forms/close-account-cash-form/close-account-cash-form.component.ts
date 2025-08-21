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
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef, MatHeaderRow, MatHeaderRowDef,
  MatRow,
  MatTable
} from "@angular/material/table";
import {MatFormField} from "@angular/material/form-field";
import {MatInput} from "@angular/material/input";
import {MatButton} from "@angular/material/button";
import {MatDivider} from "@angular/material/divider";

@Component({
  selector: 'app-close-account-cash-form',
  standalone: true,
  imports: [
    NgForOf,
    ReactiveFormsModule,
    DecimalPipe,
    NgStyle,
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
    MatDivider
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
  expectedCloseValue: number = 250.75;


  displayedColumns = ['denominacion', 'cantidad', 'subtotal'];

  constructor(
    private environmentService: EnvironmentService,
    private gestionNotariasService: GestionNotariasService,
    private fb: FormBuilder,
    private toastrService: ToastrService
  ) {
    this.mnemonicDenominationCoin = this.environmentService.getDenominationCoin();
    this.mnemonicDenominationDollar = this.environmentService.getDenominationDollar();
  }

  async ngOnInit(): Promise<void> {
    this.loading = true;
    try {
      await this.initForm();
    } catch (e) {
      this.toastrService.error('Error al inicializar el formulario', 'Error');
    } finally {
      this.loading = false;
    }
  }

  async initForm() {
    await this.getCatalogs();
    this.form = this.fb.group({
      coins: this.fb.array([]),
      bills: this.fb.array([])
    });
    //this.loadDenominations();
  }

  async getCatalogs(): Promise<void> {
    try {
      await Promise.all([
        this.getByMnemonicFatherAsync(this.mnemonicDenominationCoin),
        this.getByMnemonicFatherAsync(this.mnemonicDenominationDollar),
      ]);
      this.tryBuildForm();
    } catch (err) {
      // ya se mostró el toastr en getByMnemonicFatherAsync
      console.error('Error en getCatalogs:', err);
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

  /**
   * Construye el formulario una sola vez, cuando ambos catálogos tengan datos.
   */
  private tryBuildForm(): void {
    if (this.form) return;
    if (!this.denominationCoinData.length || !this.denominationDollarData.length) return;

    this.form = this.fb.group({
      coins: this.fb.array(
        this.denominationCoinData.map((c) =>
          this.fb.group({
            id: [c.id],
            nemonico: [c.nemonico],
            descripcion: [c.descripcion],
            valor: [this.toNumber(c.nombre)], // "0.10" -> 0.1
            cantidad: [0, [Validators.min(0)]],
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
            cantidad: [0, [Validators.min(0)]],
          })
        )
      ),
    });
  }

  // --- Getters de conveniencia ---
  get coins(): FormArray {
    return this.form.get('coins') as FormArray;
  }

  get bills(): FormArray {
    return this.form.get('bills') as FormArray;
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

  // --- Submit ---
  onSubmit(): void {
    if (!this.form) return;
    const payload = {
      expectedCloseValue: this.expectedCloseValue,
      totalCounted: this.totalCounted,
      difference: this.difference,
      coins: this.coins.value,
      bills: this.bills.value,
    };
    console.log('Cierre de caja:', payload);
    // TODO: enviar a tu backend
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
