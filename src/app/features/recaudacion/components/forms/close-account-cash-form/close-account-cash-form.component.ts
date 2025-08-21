import {Component, OnInit} from '@angular/core';
import {GestionNotariasService} from "../../../../../shared/services/gestion-notarias.service";
import {EnvironmentService} from "../../../../../shared/services/environment.service";
import {AuxCatalogByFatherMnemonic} from "../../../../../shared/interfaces/aux-catalog-by-father-mnemonic";
import {NgForOf} from "@angular/common";

@Component({
  selector: 'app-close-account-cash-form',
  standalone: true,
  imports: [
    NgForOf
  ],
  templateUrl: './close-account-cash-form.component.html',
  styleUrl: './close-account-cash-form.component.scss'
})
export class CloseAccountCashFormComponent implements OnInit {

  mnemonicDenominationCoin: string = '';
  mnemonicDenominationDollar: string = '';

  denominationCoinData: AuxCatalogByFatherMnemonic[] = [];
  denominationDollarData: AuxCatalogByFatherMnemonic[] = [];

  constructor(
    private environmentService: EnvironmentService,
    private gestionNotariasService: GestionNotariasService
  ) {
    this.mnemonicDenominationCoin = this.environmentService.getDenominationCoin();
    this.mnemonicDenominationDollar = this.environmentService.getDenominationDollar();
  }

  ngOnInit(): void {
    // Initialization logic can go here
    this.getCatalogs();
  }

  getCatalogs(){
    this.getByMnemonicFather(this.mnemonicDenominationCoin);
    this.getByMnemonicFather(this.mnemonicDenominationDollar);
  }

  orderMnemonicFather(auxCatalog: AuxCatalogByFatherMnemonic[]): AuxCatalogByFatherMnemonic[] {
    return [...auxCatalog].sort((a, b) => a.orden - b.orden);
  }

  getByMnemonicFather(fatherMnemonic: string) {
    this.gestionNotariasService.getByMnemonicFather(fatherMnemonic).subscribe({
      next: (data) => {
        console.log('Catalog data:', data);
        if (fatherMnemonic === this.mnemonicDenominationCoin) {
          this.denominationCoinData = data;
          this.denominationCoinData = this.orderMnemonicFather(this.denominationCoinData);
        } else if (fatherMnemonic === this.mnemonicDenominationDollar) {
          this.denominationDollarData = data;
          this.denominationDollarData = this.orderMnemonicFather(this.denominationDollarData);
        }
      },
      error: (error) => {
        console.error('Error fetching catalog data:', error);
      }
    });
  }

}
